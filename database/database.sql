-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 20, 2026 at 12:00 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `node_project`
--

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` bigint(20) NOT NULL,
  `cost` decimal(8,2) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `status` varchar(255) NOT NULL,
  `city` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `phone` varchar(255) NOT NULL,
  `date` datetime NOT NULL,
  `products_ids` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` bigint(20) NOT NULL,
  `order_id` bigint(20) NOT NULL,
  `product_id` bigint(20) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_price` decimal(8,2) NOT NULL,
  `product_image` varchar(255) NOT NULL,
  `product_quantity` int(11) NOT NULL,
  `order_date` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` bigint(20) NOT NULL,
  `order_id` bigint(20) NOT NULL,
  `transaction_id` text NOT NULL,
  `date` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `price` float(8,2) NOT NULL,
  `sale_price` float(8,2) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `image` text NOT NULL,
  `category` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `offer_category` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `description`, `price`, `sale_price`, `quantity`, `image`, `category`, `type`, `offer_category`) VALUES
(1, 'Classic Cheese Burger', 'Juicy beef patty layered with cheddar cheese, fresh lettuce, tomatoes, and onions in a toasted sesame bun', 15.00, 0.00, 0, 'f2.png', 'burger', 'non-veg', NULL),
(2, 'Garden Veg Pizza', 'Freshly baked pizza loaded with mushrooms, bell peppers, onions, and melted cheese on a crunchy crust', 17.00, 0.00, 0, 'f3.png', 'pizza', 'veg', 'Pizza Days'),
(3, 'Chicken Supreme Pizza', 'Loaded with tender chicken pieces, melted mozzarella, and signature seasonings on a crispy crust', 22.00, 0.00, 0, 'f6.png', 'pizza', 'non-veg', 'Pizza Days'),
(4, 'Prawn Pizza', 'Crispy pizza topped with prawn, melted mozzarella cheese and a blend of Italian herbs', 20.00, NULL, 0, 'f1.png', 'pizza', 'non-veg', 'Pizza Days'),
(5, 'French Fries', 'Golden crispy fries seasoned with salt and served hot for the perfect crunchy bite and taste', 15.00, NULL, 0, 'f5.png', 'fries', 'veg', 'Tasty Thursdays'),
(6, 'Pasta Salad', 'Tender pasta mixed with fresh vegetables and olives and tossed in a light, flavorful dressing', 12.00, NULL, 0, 'f4.png', 'pasta', 'veg', 'Tasty Thursdays'),
(7, 'Crispy Chicken Burger', 'Crispy fried chicken fillet topped with fresh lettuce, tomatoes, and creamy sauce in a soft toasted bun', 12.00, NULL, 0, 'f7.png', 'burger', 'non-veg', NULL),
(8, 'Veggie Delight Burger', 'A delicious vegetable patty layered with fresh lettuce, tomatoes, and flavorful sauce in a sesame seed bun', 14.00, NULL, 0, 'f8.png', 'burger', 'veg', 'Tasty Thursdays'),
(9, 'Cheesy Pasta', 'Creamy pasta blended with melted cheese, herbs, and fresh ingredients for a rich and satisfying taste', 11.00, NULL, 0, 'f9.png', 'pasta', 'veg', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
