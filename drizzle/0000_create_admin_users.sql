CREATE TABLE `admin_users` (
  `id` TEXT PRIMARY KEY NOT NULL,
  `email` TEXT NOT NULL,
  `name` TEXT NOT NULL,
  `password` TEXT NOT NULL,
  `created_at` INTEGER NOT NULL
);
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);
