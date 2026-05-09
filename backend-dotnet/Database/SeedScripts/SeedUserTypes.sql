SET IDENTITY_INSERT [user_types] ON;

INSERT INTO [user_types] ([id], [type_name]) VALUES 
(1, 'HR'),
(2, 'Manager'),
(3, 'Employee');

SET IDENTITY_INSERT [user_types] OFF;
GO
