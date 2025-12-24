
-- 23-12-25

ALTER TABLE users
MODIFY COLUMN user_role ENUM('employee','admin','super_admin') NOT NULL;

DROP TABLE users_role;

CREATE TABLE `users_role` (
  `id` int unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `role` enum('admin','employee') NOT NULL,
  PRIMARY KEY (`id`)
);

insert into users_role (role)  
values
('admin'),
('employee');