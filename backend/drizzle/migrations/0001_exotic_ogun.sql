CREATE TABLE `admin_notification` (
	`id` text PRIMARY KEY NOT NULL,
	`description` text NOT NULL,
	`userEmail` text NOT NULL,
	`createdAt` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `bill` (
	`id` text PRIMARY KEY NOT NULL,
	`serviceboyName` text NOT NULL,
	`serviceType` text NOT NULL,
	`customerName` text NOT NULL,
	`contactNumber` text NOT NULL,
	`address` text NOT NULL,
	`serviceCharge` integer NOT NULL,
	`notes` text NOT NULL,
	`paymentMethod` text NOT NULL,
	`total` text NOT NULL,
	`cashGiven` text NOT NULL,
	`change` text NOT NULL,
	`date` text DEFAULT '2025-09-19T05:51:30.954Z',
	`billNumber` text NOT NULL,
	`status` text NOT NULL,
	`signature` text NOT NULL,
	`gstPercentage` integer NOT NULL,
	`engineerCommission` integer NOT NULL,
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `dealer` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`dealer_type` text NOT NULL,
	`company_name` text,
	`contact_person` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`address` text,
	`city` text,
	`state` text,
	`pincode` text,
	`bank_name` text,
	`account_holder_name` text,
	`account_number` text,
	`ifsc_code` text,
	`remarks` text,
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE UNIQUE INDEX `dealer_code_unique` ON `dealer` (`code`);--> statement-breakpoint
CREATE TABLE `engineer_summary` (
	`id` text PRIMARY KEY NOT NULL,
	`engineerId` text NOT NULL,
	`engineerName` text NOT NULL,
	`month` text NOT NULL,
	`year` text NOT NULL,
	`monthlyCommission` integer DEFAULT 0 NOT NULL,
	`monthlyPaid` integer DEFAULT 0 NOT NULL,
	`pendingAmount` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `engineer` (
	`id` text PRIMARY KEY NOT NULL,
	`engineerName` text NOT NULL,
	`address` text NOT NULL,
	`contactNumber` text NOT NULL,
	`email` text NOT NULL,
	`aadharNumber` text NOT NULL,
	`panNumber` text NOT NULL,
	`city` text NOT NULL,
	`created_at` text DEFAULT '2025-09-19T05:51:30.953Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.953Z'
);
--> statement-breakpoint
CREATE TABLE `monthly_revenue` (
	`id` text PRIMARY KEY NOT NULL,
	`month` text NOT NULL,
	`year` text NOT NULL,
	`total` integer NOT NULL,
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `notification` (
	`id` text PRIMARY KEY NOT NULL,
	`description` text NOT NULL,
	`userEmail` text NOT NULL,
	`createdAt` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `order` (
	`id` text PRIMARY KEY NOT NULL,
	`serviceboyName` text NOT NULL,
	`serviceType` text NOT NULL,
	`clientName` text NOT NULL,
	`phoneNumber` text NOT NULL,
	`address` text NOT NULL,
	`billAmount` integer NOT NULL,
	`status` text NOT NULL,
	`serviceDate` text NOT NULL,
	`serviceTime` text NOT NULL,
	`serviceboyEmail` text NOT NULL,
	`serviceboyContactNumber` text NOT NULL,
	`completedAt` text DEFAULT '2025-09-19T05:51:30.954Z',
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `payment` (
	`id` text PRIMARY KEY NOT NULL,
	`engineerId` text NOT NULL,
	`engineerName` text NOT NULL,
	`amount` integer NOT NULL,
	`date` text DEFAULT '2025-09-19T05:51:30.954Z',
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `photo` (
	`id` text PRIMARY KEY NOT NULL,
	`before_image_url` text NOT NULL,
	`after_image_url` text,
	`notes` text,
	`date` text NOT NULL,
	`user_email` text NOT NULL,
	`created_at` text DEFAULT '2025-09-19T05:51:30.954Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.954Z'
);
--> statement-breakpoint
CREATE TABLE `register` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password` text NOT NULL,
	`role` text DEFAULT 'engineer' NOT NULL,
	`created_at` text DEFAULT '2025-09-19T05:51:30.952Z',
	`updated_at` text DEFAULT '2025-09-19T05:51:30.953Z'
);
--> statement-breakpoint
CREATE UNIQUE INDEX `register_email_unique` ON `register` (`email`);--> statement-breakpoint
DROP TABLE `account`;--> statement-breakpoint
DROP TABLE `contacts`;