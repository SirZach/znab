ALTER TABLE "categories" DROP CONSTRAINT "categories_goal_type_check";--> statement-breakpoint
ALTER TABLE "categories" DROP COLUMN "goal_type";--> statement-breakpoint
ALTER TABLE "categories" DROP COLUMN "goal_target";--> statement-breakpoint
ALTER TABLE "categories" DROP COLUMN "goal_target_month";