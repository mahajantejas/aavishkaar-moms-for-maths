-- Khel Pitara: one flat row per analytics event, for the weekly Looker Studio dashboard.
--
-- Source: the GA4 → BigQuery daily export. With Consent Mode denied, GA4's own
-- reports stay thin, but the export keeps every cookieless event with its
-- parameters. user_pseudo_id and session IDs are NULL on those rows, so this
-- view counts events, never users: unique visitors come from Cloudflare Web
-- Analytics instead.
--
-- Before running: replace YOUR_PROJECT and analytics_XXXXXXXXX with the
-- BigQuery project and dataset the GA4 link created (BigQuery → Explorer).

CREATE OR REPLACE VIEW `YOUR_PROJECT.analytics_XXXXXXXXX.khel_pitara_events` AS
WITH events AS (
  SELECT
    PARSE_DATE('%Y%m%d', event_date) AS event_date,
    TIMESTAMP_MICROS(event_timestamp) AS event_ts,
    event_name,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_location') AS page_location,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_referrer') AS page_referrer,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'lang') AS lang,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'query') AS query,
    (SELECT COALESCE(value.int_value, CAST(value.double_value AS INT64), SAFE_CAST(value.string_value AS INT64))
       FROM UNNEST(event_params) WHERE key = 'results_count') AS results_count,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'grade') AS grade,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'domain') AS domain,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'outcome') AS outcome,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'game_id') AS game_id,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'game_title') AS game_title,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'platform') AS platform,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'mode') AS mode,
    device.category AS device_category,
    geo.country AS country,
    geo.region AS region
  FROM `YOUR_PROJECT.analytics_XXXXXXXXX.events_*`
  WHERE _TABLE_SUFFIX NOT LIKE 'intraday%'
    AND event_name IN ('page_view', 'library_searched', 'library_filtered', 'game_opened', 'video_opened')
)
SELECT
  * EXCEPT (page_location, page_referrer),
  DATE_TRUNC(event_date, WEEK(MONDAY)) AS week_start,
  NET.HOST(page_location) AS site_host,
  -- Cloudflare preview builds live at <branch-or-hash>.<project>.pages.dev;
  -- production is <project>.pages.dev or a custom domain. Filter dashboards to FALSE.
  (NET.HOST(page_location) LIKE 'localhost%'
   OR REGEXP_CONTAINS(NET.HOST(page_location), r'^[^.]+\.[^.]+\.pages\.dev$')) AS is_test_traffic,
  -- Where the visit came from, in plain buckets (page_view rows only).
  CASE
    WHEN event_name != 'page_view' THEN NULL
    WHEN page_referrer IS NULL OR page_referrer = '' THEN 'Direct / WhatsApp / bookmark'
    WHEN REGEXP_CONTAINS(NET.HOST(page_referrer), r'(^|\.)(whatsapp\.com|wa\.me)$') THEN 'WhatsApp'
    WHEN REGEXP_CONTAINS(NET.HOST(page_referrer), r'(^|\.)(instagram\.com|l\.instagram\.com)$') THEN 'Instagram'
    WHEN REGEXP_CONTAINS(NET.HOST(page_referrer), r'(^|\.)(youtube\.com|youtu\.be)$') THEN 'YouTube'
    WHEN REGEXP_CONTAINS(NET.HOST(page_referrer), r'(^|\.)(facebook\.com|fb\.com)$') THEN 'Facebook'
    WHEN REGEXP_CONTAINS(NET.HOST(page_referrer), r'(^|\.)google\.') THEN 'Google search'
    WHEN NET.HOST(page_referrer) = NET.HOST(page_location) THEN 'Internal'
    ELSE 'Other website'
  END AS source
FROM events;
