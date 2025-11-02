DROP TABLE `dealer`;--> statement-breakpoint
DROP INDEX "register_email_unique";--> statement-breakpoint
ALTER TABLE `admin_notification` ALTER COLUMN "createdAt" TO "createdAt" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
CREATE UNIQUE INDEX `register_email_unique` ON `register` (`email`);--> statement-breakpoint
ALTER TABLE `bill` ALTER COLUMN "date" TO "date" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `bill` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `bill` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `engineer_summary` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `engineer_summary` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `engineer` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `engineer` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `monthly_revenue` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `monthly_revenue` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `notification` ALTER COLUMN "createdAt" TO "createdAt" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `order` ALTER COLUMN "completedAt" TO "completedAt" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `order` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `order` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.879Z';--> statement-breakpoint
ALTER TABLE `payment` ALTER COLUMN "date" TO "date" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `payment` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `payment` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `photo` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `photo` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.880Z';--> statement-breakpoint
ALTER TABLE `register` ALTER COLUMN "created_at" TO "created_at" text DEFAULT '2025-09-19T06:27:58.878Z';--> statement-breakpoint
ALTER TABLE `register` ALTER COLUMN "updated_at" TO "updated_at" text DEFAULT '2025-09-19T06:27:58.878Z';