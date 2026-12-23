-- Migration 010: Fix next-occurrence generation for repeating reminders
-- Replaces the trigger function from migration 008, which failed for every repeating reminder:
--   * It read reminders.interval_days, which does not exist (the column is repeat_interval_days).
--     The error rolled back the status update, leaving the reminder stuck in 'in_progress'.
--   * Weekly reminders read repeat_day_of_week instead of the repeat_days_of_week array.
--   * repeat_days_of_week and repeat_day_of_month were not copied to the next occurrence.
--   * The next occurrence could land in the past and cause a run of make-up calls.
-- Safe to re-run. Changes no existing rows.

CREATE OR REPLACE FUNCTION public.schedule_next_reminder_occurrence()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v_timezone  TEXT;
  v_date      DATE;         -- candidate date, in the user's timezone
  v_time      TIME;         -- time of day, in the user's timezone
  v_month     DATE;         -- first day of the candidate month
  v_next      TIMESTAMPTZ;
BEGIN
  -- Idempotency: skip if the next occurrence already exists
  IF EXISTS (SELECT 1 FROM public.reminders WHERE parent_reminder_id = NEW.id) THEN
    RETURN NEW;
  END IF;

  SELECT u.timezone INTO v_timezone FROM public.users u WHERE u.id = NEW.user_id;

  -- Work in local time so the call stays at the same clock time across DST changes
  v_date := (NEW.scheduled_at AT TIME ZONE v_timezone)::DATE;
  v_time := (NEW.scheduled_at AT TIME ZONE v_timezone)::TIME;

  -- Step forward until the occurrence is in the future; overdue ones are skipped
  LOOP
    v_month := (DATE_TRUNC('month', v_date::TIMESTAMP) + INTERVAL '1 month')::DATE;

    v_date := CASE NEW.repeat_type
      WHEN 'daily' THEN
        CASE WHEN NEW.repeat_interval_days > 0 THEN v_date + NEW.repeat_interval_days END
      WHEN 'weekly' THEN
        -- First selected weekday (0=Sunday..6=Saturday) within the next 7 days
        (SELECT MIN(v_date + d)
         FROM pg_catalog.generate_series(1, 7) AS d
         WHERE EXTRACT(DOW FROM v_date + d)::INT = ANY (NEW.repeat_days_of_week))
      WHEN 'monthly_date' THEN
        v_month + (NEW.repeat_day_of_month - 1)
      WHEN 'monthly_day' THEN
        -- Nth weekday of the next month
        v_month
          + (NEW.repeat_day_of_week - EXTRACT(DOW FROM v_month)::INT + 7) % 7
          + (NEW.repeat_week_of_month - 1) * 7
    END;

    IF v_date IS NULL THEN
      RAISE WARNING 'Reminder % has incomplete repeat settings (type: %); no next occurrence created',
        NEW.id, NEW.repeat_type;
      RETURN NEW;
    END IF;

    -- repeat_end_date is inclusive
    IF v_date > NEW.repeat_end_date THEN
      RETURN NEW;
    END IF;

    v_next := (v_date + v_time) AT TIME ZONE v_timezone;
    EXIT WHEN v_next > GREATEST(NOW(), NEW.scheduled_at);
  END LOOP;

  INSERT INTO public.reminders (
    user_id, callback_number, recording_url, recording_duration, scheduled_at,
    status, source, is_repeating, repeat_type, repeat_interval_days,
    repeat_days_of_week, repeat_day_of_month, repeat_week_of_month,
    repeat_day_of_week, repeat_end_date, parent_reminder_id
  ) VALUES (
    NEW.user_id, NEW.callback_number, NEW.recording_url, NEW.recording_duration, v_next,
    'pending', NEW.source, TRUE, NEW.repeat_type, NEW.repeat_interval_days,
    NEW.repeat_days_of_week, NEW.repeat_day_of_month, NEW.repeat_week_of_month,
    NEW.repeat_day_of_week, NEW.repeat_end_date, NEW.id
  );

  RETURN NEW;
END;
$$;

-- Fire only when a repeating reminder's status changes to a final delivery status,
-- so editing an already finished reminder does not create a new one.
DROP TRIGGER IF EXISTS trigger_next_reminder_occurrence ON public.reminders;

CREATE TRIGGER trigger_next_reminder_occurrence
  AFTER UPDATE ON public.reminders
  FOR EACH ROW
  WHEN (
    NEW.is_repeating
    AND NEW.status IN ('delivered', 'voicemail', 'missed')
    AND OLD.status IS DISTINCT FROM NEW.status
  )
  EXECUTE FUNCTION public.schedule_next_reminder_occurrence();
