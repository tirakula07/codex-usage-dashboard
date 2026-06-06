CREATE TABLE `api_cost_buckets` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`project_id` text,
	`api_key_id` text,
	`line_item` text,
	`amount_value` real,
	`amount_currency` text,
	`quantity` real,
	`raw_hash` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`source_id`) REFERENCES `sync_sources`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `api_cost_buckets_raw_hash_idx` ON `api_cost_buckets` (`raw_hash`);--> statement-breakpoint
CREATE TABLE `daily_metrics` (
	`day` text PRIMARY KEY NOT NULL,
	`sessions_count` integer DEFAULT 0 NOT NULL,
	`projects_count` integer DEFAULT 0 NOT NULL,
	`user_messages` integer DEFAULT 0 NOT NULL,
	`assistant_messages` integer DEFAULT 0 NOT NULL,
	`tool_calls` integer DEFAULT 0 NOT NULL,
	`input_tokens` integer DEFAULT 0 NOT NULL,
	`cached_input_tokens` integer DEFAULT 0 NOT NULL,
	`output_tokens` integer DEFAULT 0 NOT NULL,
	`reasoning_tokens` integer DEFAULT 0 NOT NULL,
	`total_tokens` integer DEFAULT 0 NOT NULL,
	`estimated_cost_usd` real
);
--> statement-breakpoint
CREATE TABLE `diagnostics` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text,
	`file_path` text,
	`severity` text NOT NULL,
	`message` text NOT NULL,
	`occurrence_count` integer DEFAULT 1 NOT NULL,
	`first_line` integer,
	`last_line` integer,
	`last_seen_at` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`source_id`) REFERENCES `sync_sources`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `diagnostics_source_idx` ON `diagnostics` (`source_id`);--> statement-breakpoint
CREATE INDEX `diagnostics_severity_idx` ON `diagnostics` (`severity`);--> statement-breakpoint
CREATE TABLE `session_events` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`event_type` text NOT NULL,
	`timestamp` text,
	`model` text,
	`role` text,
	`tool_name` text,
	`input_tokens` integer DEFAULT 0 NOT NULL,
	`cached_input_tokens` integer DEFAULT 0 NOT NULL,
	`output_tokens` integer DEFAULT 0 NOT NULL,
	`reasoning_tokens` integer DEFAULT 0 NOT NULL,
	`total_tokens` integer DEFAULT 0 NOT NULL,
	`raw_event_hash` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `session_events_hash_idx` ON `session_events` (`raw_event_hash`);--> statement-breakpoint
CREATE INDEX `session_events_session_idx` ON `session_events` (`session_id`);--> statement-breakpoint
CREATE INDEX `session_events_timestamp_idx` ON `session_events` (`timestamp`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text,
	`external_session_id` text NOT NULL,
	`project_path` text,
	`project_name` text,
	`repo_name` text,
	`started_at` text,
	`ended_at` text,
	`model` text,
	`provider` text,
	`user_message_count` integer DEFAULT 0 NOT NULL,
	`assistant_message_count` integer DEFAULT 0 NOT NULL,
	`tool_call_count` integer DEFAULT 0 NOT NULL,
	`input_tokens` integer DEFAULT 0 NOT NULL,
	`cached_input_tokens` integer DEFAULT 0 NOT NULL,
	`output_tokens` integer DEFAULT 0 NOT NULL,
	`reasoning_tokens` integer DEFAULT 0 NOT NULL,
	`total_tokens` integer DEFAULT 0 NOT NULL,
	`estimated_cost_usd` real,
	`has_content_index` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`source_id`) REFERENCES `sync_sources`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_source_external_idx` ON `sessions` (`source_id`,`external_session_id`);--> statement-breakpoint
CREATE INDEX `sessions_started_at_idx` ON `sessions` (`started_at`);--> statement-breakpoint
CREATE INDEX `sessions_project_idx` ON `sessions` (`project_name`);--> statement-breakpoint
CREATE INDEX `sessions_model_idx` ON `sessions` (`model`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sync_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`path_or_label` text NOT NULL,
	`last_synced_at` text,
	`status` text NOT NULL,
	`error_message` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
