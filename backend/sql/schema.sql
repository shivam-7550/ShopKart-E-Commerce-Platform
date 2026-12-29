-- ShopKart MySQL Database Setup
-- Note: Spring Boot automatically creates tables (ddl-auto=update) and seeds rich sample products
-- on first startup via DataSeeder.java. Run this script only if you want to create the DB manually.

CREATE DATABASE IF NOT EXISTS shopkart_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shopkart_db;
