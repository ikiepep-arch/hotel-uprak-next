-- UPRAK Security Basis Data - Aplikasi Hotel (MD5 & Hash)
-- Import lewat HeidiSQL / phpMyAdmin (Laragon)
CREATE DATABASE IF NOT EXISTS hotel_uprak CHARACTER SET utf8mb4;
USE hotel_uprak;

DROP TABLE IF EXISTS pembayaran;
DROP TABLE IF EXISTS kamar;
DROP TABLE IF EXISTS users;

-- Tabel pengguna: password disimpan sebagai hash MD5 (32 karakter), BUKAN teks biasa
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password CHAR(32) NOT NULL,
  role ENUM('admin','petugas','manager') NOT NULL DEFAULT 'petugas'
);

-- Tabel kamar hotel
CREATE TABLE kamar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomor VARCHAR(10) NOT NULL UNIQUE,
  tipe VARCHAR(30) NOT NULL,
  harga INT NOT NULL,
  status ENUM('tersedia','terisi') NOT NULL DEFAULT 'tersedia'
);

-- Password asli: admin123, petugas123, manager123 (disimpan sebagai MD5)
INSERT INTO users (nama, username, password, role) VALUES
('Administrator', 'admin', MD5('admin123'), 'admin'),
('Petugas Resepsionis', 'petugas', MD5('petugas123'), 'petugas'),
('Manager Hotel', 'manager', MD5('manager123'), 'manager');

INSERT INTO kamar (nomor, tipe, harga, status) VALUES
('101','Standard',300000,'tersedia'),
('102','Standard',300000,'terisi'),
('201','Deluxe',500000,'tersedia'),
('202','Deluxe',500000,'tersedia'),
('301','Suite',900000,'terisi');

-- Tabel pembayaran (fitur tambahan)
CREATE TABLE pembayaran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_tamu VARCHAR(100) NOT NULL,
  kamar_id INT NULL,
  jumlah INT NOT NULL,
  metode ENUM('tunai','transfer','kartu') NOT NULL DEFAULT 'tunai',
  tanggal DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id INT NULL,
  FOREIGN KEY (kamar_id) REFERENCES kamar(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO pembayaran (nama_tamu, kamar_id, jumlah, metode, user_id) VALUES
('Budi Santoso', 2, 600000, 'tunai', 2),
('Rina Wijaya', 5, 1800000, 'transfer', 2);
