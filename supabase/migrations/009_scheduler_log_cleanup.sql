-- Migration 009: Clean up scheduler history and keep it from growing back
-- The every-minute job from migration 007 leaves a row in three tables per run:
--   net._http_response    pg_net response log. pg_net deletes rows after 6 hours, but the
--                         space was not being reclaimed (267 MB for 360 rows).
--   cron.job_run_details  pg_cron run history. Never purged by default.
--   public.scheduler_log  App run log. The admin UI reads the last 24 hours and last 10 runs.
-- Safe to re-run. Does not touch users, reminders, call_log, settings, or pending pg_net requests.

-- One-time cleanup. TRUNCATE returns the disk space immediately.
TRUNCATE net._http_response;
TRUNCATE cron.job_run_details;
DELETE FROM public.scheduler_log WHERE executed_at < now() - INTERVAL '7 days';

-- Daily cleanup (times are UTC). Separate jobs, so a failure in one does not block the other.
-- Nothing in the app reads net._http_response, so it is emptied outright; a DELETE would
-- leave the same dead space behind.
SELECT cron.schedule(
  'cleanup-http-responses',
  '17 8 * * *',
  $$TRUNCATE net._http_response$$
);

SELECT cron.schedule(
  'cleanup-scheduler-history',
  '27 8 * * *',
  $$
  DELETE FROM cron.job_run_details WHERE start_time < now() - INTERVAL '7 days';
  DELETE FROM public.scheduler_log WHERE executed_at < now() - INTERVAL '7 days';
  $$
);
