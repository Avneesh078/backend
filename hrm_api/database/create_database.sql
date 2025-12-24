-- SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `company`;
CREATE TABLE `company` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE ,
  `uuid` char(36) NOT NULL UNIQUE,
  `name` varchar(255) NOT NULL,
  `legal_name` varchar(255) DEFAULT NULL,
  `registration_number` varchar(100) DEFAULT NULL,
  `gst_number` varchar(50) DEFAULT NULL,
  `pan_number` varchar(20) DEFAULT NULL,
  `tan_number` varchar(20) DEFAULT NULL,
  `cin_number` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `website` varchar(150) DEFAULT NULL,
  `company_type` enum('private','public','government','startup','ngo','test') NOT NULL DEFAULT 'private',
  `industry_type` varchar(100) DEFAULT NULL,
  `logo_url` varchar(255) DEFAULT NULL,
  `tagline` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive','suspended','closed') NOT NULL DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
);

DROP TABLE IF EXISTS `company_addresses`;

CREATE TABLE `company_addresses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `company_id` bigint unsigned NOT NULL,
  `address_type` enum('head_office','branch_office','warehouse','billing','other') DEFAULT 'head_office',
  `address_line1` varchar(255) NOT NULL,
  `address_line2` varchar(255) DEFAULT NULL,
  `landmark` varchar(255) DEFAULT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `country` varchar(100) NOT NULL DEFAULT 'India',
  `postal_code` varchar(20) DEFAULT NULL,
  `is_primary` tinyint(1) DEFAULT '0',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `company_id` (`company_id`),
  CONSTRAINT `company_addresses_company_id` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` char(36) NOT NULL,

  -- Company related (nullable for super_admin)
  `company_id` bigint unsigned DEFAULT NULL,
  `company_address_id` bigint unsigned DEFAULT NULL,
  `current_salary_id` bigint unsigned DEFAULT NULL,
  `current_designation_id` bigint unsigned DEFAULT NULL,

  -- Basic info (required for all roles)
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `secondary_email` varchar(150) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `gender` varchar(255) DEFAULT NULL,

  -- Optional HR fields
  `marital_status` enum('unmarried','married','engaged','other') DEFAULT NULL,
  `date_of_marriage` date DEFAULT NULL,
  `date_of_joining` date DEFAULT NULL,
  `date_of_leaving` date DEFAULT NULL,

  -- Role
  `user_role` enum('employee','admin','super_admin') NOT NULL,

  `image_url` varchar(255) DEFAULT NULL,
  `employee_code` varchar(55) DEFAULT NULL,
  `status` enum('active','inactive','resigned','terminated') NOT NULL DEFAULT 'active',

  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uuid` (`uuid`),
  UNIQUE KEY `email` (`email`),

  KEY `company_id` (`company_id`),
  KEY `company_address_id` (`company_address_id`),
  KEY `current_salary_id` (`current_salary_id`),
  KEY `current_designation_id` (`current_designation_id`),

  CONSTRAINT `users_company_id`
    FOREIGN KEY (`company_id`) REFERENCES `company` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,

  CONSTRAINT `users_address_id`
    FOREIGN KEY (`company_address_id`) REFERENCES `company_addresses` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,

  CONSTRAINT `users_current_salary_id`
    FOREIGN KEY (`current_salary_id`) REFERENCES `salary` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,

  CONSTRAINT `designation_designation_id`
    FOREIGN KEY (`current_designation_id`) REFERENCES `designation` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
);

DROP TABLE IF EXISTS `designation`;

CREATE TABLE `designation` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `designation` enum('software_developer','team_leader','hr','tester') NOT NULL,
  PRIMARY KEY (`id`)
);

DROP TABLE IF EXISTS `documents`;

CREATE TABLE `documents` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned DEFAULT NULL,
  `company_id` bigint unsigned DEFAULT NULL,
  `document_type` enum('aadhaar','pan','driving_license','passport','voter_id','passbook','gst_certificate','company_registration','others') DEFAULT 'others',
  `document_number` varchar(100) DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `file_url` varchar(255) DEFAULT NULL,
  `belongs_to` enum('company_document','user_document') NOT NULL,
  `description` text,
  `uploaded_by` bigint unsigned DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `company_id` (`company_id`),
  KEY `uploaded_by` (`uploaded_by`),
  CONSTRAINT `documents_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `documents_company_id` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `documents_uploaded_by` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
);

DROP TABLE IF EXISTS `family`;

CREATE TABLE `family` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` varchar(36) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `father_name` varchar(255) DEFAULT NULL,
  `mother_name` varchar(255) DEFAULT NULL,
  `spouse_name` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `family_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);


DROP TABLE IF EXISTS `family_members`;

CREATE TABLE `family_members` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `family_id` bigint unsigned NOT NULL,
  `type` enum('brother','sister') NOT NULL,
  `name` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `family_id` (`family_id`),
  CONSTRAINT `family_members_family_id` FOREIGN KEY (`family_id`) REFERENCES `family` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);


DROP TABLE IF EXISTS `leaving_reasons`;
CREATE TABLE `leaving_reasons` (
  `id` int unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `leaving_reason` enum('absconding','personal_issues','career_growth','medical_reasons') NOT NULL,
  PRIMARY KEY (`id`)
);


DROP TABLE IF EXISTS `salary`;

CREATE TABLE `salary` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `salary_month` date NOT NULL,
  `no_of_days` tinyint unsigned NOT NULL,
  `gratuity` decimal(10,2) DEFAULT '0.00',
  `employer_pf` decimal(10,2) DEFAULT '0.00',
  `basic_pay` decimal(10,2) NOT NULL,
  `house_rent_allowance` decimal(10,2) DEFAULT '0.00',
  `special_allowance` decimal(10,2) DEFAULT '0.00',
  `arrears` decimal(10,2) DEFAULT '0.00',
  `tax_deduction_at_source` decimal(10,2) DEFAULT '0.00',
  `net_pay` decimal(12,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `salary_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);


DROP TABLE IF EXISTS `salary_components`;
CREATE TABLE `salary_components` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `basic_salary` decimal(10,2) NOT NULL,
  `hra` decimal(10,2) DEFAULT '0.00',
  `special_allowances` decimal(10,2) DEFAULT '0.00',
  `gratuity` decimal(10,2) DEFAULT '0.00',
  `employer_pf_actual` decimal(10,2) DEFAULT '0.00',
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `salary_components_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);


DROP TABLE IF EXISTS `user_address`;
CREATE TABLE `user_address` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `type` enum('permanent','contact') NOT NULL,
  `house_no` varchar(100) DEFAULT NULL,
  `street` varchar(150) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `district` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `pin_code` varchar(10) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_address_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);

DROP TABLE IF EXISTS `user_bank_details`;
CREATE TABLE `user_bank_details` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `bank_name` varchar(150) NOT NULL,
  `branch_name` varchar(100) DEFAULT NULL,
  `account_number` varchar(50) NOT NULL,
  `ifsc_code` varchar(20) NOT NULL,
  `is_primary` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_bank_details_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);

DROP TABLE IF EXISTS `user_designation`;

CREATE TABLE `user_designation` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` varchar(36) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `designation_id` bigint unsigned NOT NULL,
  `effective_date` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `designation_id` (`designation_id`),
  CONSTRAINT `user_designation_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_designation_designation_id` FOREIGN KEY (`designation_id`) REFERENCES `designation` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);


DROP TABLE IF EXISTS `user_education_details`;

CREATE TABLE `user_education_details` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `institution_name` varchar(255) NOT NULL,
  `courses_type` varchar(255) NOT NULL,
  `start_year` int DEFAULT NULL,
  `end_year` int DEFAULT NULL,
  `percentage` varchar(50) DEFAULT NULL,
  `max_education` varchar(500) NOT NULL DEFAULT 'Full-Time',
  `education_type` enum('Full-Time','Part-Time','Distance','Online') NOT NULL DEFAULT 'Full-Time',
  `document_type` text,
  `document_url` varchar(500) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_education_details_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ;

DROP TABLE IF EXISTS `user_emergency_contacts`;

CREATE TABLE `user_emergency_contacts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `contact_name` varchar(100) NOT NULL,
  `relation` varchar(50) DEFAULT NULL,
  `phone_number` varchar(20) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `address` text,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_emergency_contacts_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);


DROP TABLE IF EXISTS `user_experience_details`;

CREATE TABLE `user_experience_details` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `company_name` varchar(255) NOT NULL,
  `job_title` varchar(255) NOT NULL,
  `employment_type` enum('Full-Time','Part-Time','Internship','Contract','Freelance') DEFAULT 'Full-Time',
  `location` varchar(255) DEFAULT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime DEFAULT NULL,
  `currently_working` tinyint(1) DEFAULT '0',
  `responsibilities` text,
  `technologies_used` varchar(500) DEFAULT NULL,
  `reference_contact` varchar(255) DEFAULT NULL,
  `certificate_url` varchar(500) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_experience_details_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);

DROP TABLE IF EXISTS `user_leaves`;

CREATE TABLE `user_leaves` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `leave_type` enum('paid','unpaid') DEFAULT 'unpaid',
  `reason` varchar(255) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `number_of_days` smallint unsigned NOT NULL,
  `approved_by` bigint unsigned DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `approved_by` (`approved_by`),
  CONSTRAINT `user_leaves_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_leaves_approved_by` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ;
CREATE TABLE `user_loans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `uuid` char(36) NOT NULL UNIQUE,
  `user_id` bigint unsigned NOT NULL,
  `loan_amount` decimal(12,2) NOT NULL,
  `interest_rate` decimal(5,2) DEFAULT '0.00',
  `loan_issue_date` date DEFAULT NULL,
  `loan_apply_date` date DEFAULT NULL,
  `loan_duration_months` smallint unsigned NOT NULL,
  `loan_pay_mode` enum('emi','full_payment') DEFAULT 'emi',
  `approver_id` bigint unsigned DEFAULT NULL,
  `total_emi` decimal(12,2) DEFAULT '0.00',
  `remaining_amount` decimal(12,2) DEFAULT '0.00',
  `status` enum('approved','pending','rejected','completed','on_process') DEFAULT 'on_process',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `approver_id` (`approver_id`),
  CONSTRAINT `user_loans_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_loans_approver_id` FOREIGN KEY (`approver_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE salary_slip (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    uuid CHAR(36) NOT NULL DEFAULT (UUID()),

    user_id BIGINT UNSIGNED NOT NULL,
    month VARCHAR(20) NOT NULL,

    salary_slip_url TEXT NOT NULL,
    slip_name VARCHAR(255) NOT NULL,

    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_salary_slips_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);




CREATE TABLE `users_role` (
  `id` int unsigned NOT NULL AUTO_INCREMENT  UNIQUE,
  `role` enum('admin','employee','super_admin') NOT NULL,
  PRIMARY KEY (`id`)
);

ALTER TABLE `user_experience_details` 
CHANGE COLUMN `start_date` `start_date` DATE NOT NULL ,
CHANGE COLUMN `end_date` `end_date` DATE NULL DEFAULT NULL ;

ALTER TABLE `user_education_details` 
CHANGE COLUMN `start_year` `start_year` DATE NULL DEFAULT NULL ,
CHANGE COLUMN `end_year` `end_year` DATE NULL DEFAULT NULL ;


ALTER TABLE `salary` 
ADD COLUMN `self_pf` DECIMAL(10,2) NULL DEFAULT '0.00' AFTER `employer_pf`,
ADD COLUMN `bonus` VARCHAR(45) NULL DEFAULT '0.00' AFTER `self_pf`,
ADD COLUMN `loan_recovery` DECIMAL(10,2) NULL DEFAULT '0.00' AFTER `bonus`;

-- 18-12-2025
ALTER TABLE `salary` 
ADD COLUMN `salary_slip_generated` TINYINT(1)  DEFAULT 0 AFTER `net_pay`,
ADD COLUMN `email_send` TINYINT(1)  DEFAULT 0 AFTER `salary_slip_generated`;

ALTER TABLE `company` 
CHANGE COLUMN `company_type` `company_type` ENUM('private', 'public', 'government', 'startup', 'ngo', 'super_company') NOT NULL DEFAULT 'private';

ALTER TABLE `users` 
 add column `leaving_reason` enum('absconding','personal_issues','career_growth','medical_reasons','other') DEFAULT NULL AFTER date_of_leaving,
 add column `leaving_reason_text` varchar(255) DEFAULT NULL AFTER leaving_reason;

 -- SET FOREIGN_KEY_CHECKS = 1;
