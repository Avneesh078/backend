-- super admin login credential
-- email = superadmin@beganto.com
-- password = ADmin@123$


INSERT INTO leaving_reasons (leaving_reason) VALUES 
('absconding'),
('personal_issues'),
('career_growth'),
('medical_reasons');

insert into users_role (role)  
values
('admin'),
('employee');

insert into designation (designation) 
values
('tester'),
('software_developer'),
('team_leader'),
('hr'),
('director');

INSERT INTO users (
  uuid,
  first_name,
  last_name,
  email,
  password,
  mobile,
  gender,
  user_role,
  status,
  createdAt,
  updatedAt
) VALUES (
  UUID(),
  'Super',
  'Admin',
  'superadmin@beganto.com',
  '$2a$10$LwrG2KdBDmBi1HezN1fTNOiHIr4MhFnY8R8ZBm7MPG6NdNFBxZquC',
  '3214213521',
  'male',
  'super_admin',
  'active',
  NOW(),
  NOW()
);