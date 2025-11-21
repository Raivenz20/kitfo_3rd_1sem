-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 21, 2025 at 03:25 AM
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
-- Database: `kitfo_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `cuisines`
--

CREATE TABLE `cuisines` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cuisines`
--

INSERT INTO `cuisines` (`id`, `name`) VALUES
(1, 'Filipino'),
(2, 'American'),
(3, 'French'),
(4, 'Italian'),
(5, 'Chinese'),
(6, 'Japanese'),
(7, 'Mexican'),
(8, 'Indian'),
(9, 'Thai'),
(10, 'Korean');

-- --------------------------------------------------------

--
-- Table structure for table `dish_types`
--

CREATE TABLE `dish_types` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `dish_types`
--

INSERT INTO `dish_types` (`id`, `name`) VALUES
(1, 'BBQ'),
(2, 'Soup'),
(3, 'Dessert'),
(4, 'Appetizer'),
(5, 'Main Course'),
(6, 'Salad'),
(7, 'Breakfast'),
(8, 'Snack'),
(9, 'Beverage'),
(10, 'Side Dish');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `food_id` int(11) DEFAULT NULL,
  `own_recipe_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `favorites`
--

INSERT INTO `favorites` (`id`, `user_id`, `food_id`, `own_recipe_id`, `created_at`) VALUES
(80, 1, 23, NULL, '2025-11-14 21:54:42'),
(82, 1, 21, NULL, '2025-11-14 21:54:45'),
(85, 4, 26, NULL, '2025-11-15 01:08:01'),
(94, 2, 21, NULL, '2025-11-15 07:48:05'),
(96, 5, 27, NULL, '2025-11-15 08:21:53'),
(97, 5, 26, NULL, '2025-11-15 08:21:54'),
(98, 1, 27, NULL, '2025-11-15 09:02:30'),
(100, 2, 27, NULL, '2025-11-20 17:20:26');

-- --------------------------------------------------------

--
-- Table structure for table `foods`
--

CREATE TABLE `foods` (
  `id` int(11) NOT NULL,
  `title` varchar(100) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `video` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `cuisine_id` int(11) DEFAULT NULL,
  `dish_type_id` int(11) DEFAULT NULL,
  `cooking_time` int(11) DEFAULT NULL,
  `added_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `foods`
--

INSERT INTO `foods` (`id`, `title`, `image`, `video`, `description`, `cuisine_id`, `dish_type_id`, `cooking_time`, `added_by`, `created_at`) VALUES
(21, 'Garlic Butter Shrimp', 'uploads/recipes/foods/69179fc0cdc6c_1763155904.jpg', NULL, 'Juicy shrimp sautéed in rich garlic butter—simple, fast, and full of flavor.', 2, 5, 12, 1, '2025-11-14 21:31:44'),
(22, 'Chicken Teriyaki Bowl', 'uploads/recipes/foods/6917a0bd1c20c_1763156157.jpg', NULL, 'Tender chicken coated in sweet-savory teriyaki sauce over fluffy rice.', 6, 5, 25, 1, '2025-11-14 21:35:57'),
(23, 'Creamy Mushroom Soup', 'uploads/recipes/foods/6917a16402e47_1763156324.png', NULL, 'Smooth, rich, and earthy mushroom soup perfect for comfort food lovers.', 2, 2, 30, 1, '2025-11-14 21:38:44'),
(25, 'Chicken Adobo', 'uploads/recipes/foods/6917a3918fdba_1763156881.jpg', NULL, 'Classic braised chicken in soy sauce, vinegar, garlic, and spices.', 1, 5, 45, 1, '2025-11-14 21:48:01'),
(26, 'French Toast', 'uploads/recipes/foods/6917a466e10bc_1763157094.png', NULL, 'Fluffy, golden bread slices soaked in sweet egg custard and pan-fried.', 3, 7, 15, 1, '2025-11-14 21:51:34'),
(27, 'Thai Basil Chicken (Pad Kra Pao)', 'uploads/recipes/foods/691d9ed36bfd9_1763548883.jpg', 'uploads/videos/foods/691fc87a3ce3e_1763690618.mp4', 'Spicy minced chicken stir-fried with basil and chili—fast and flavorful.', 9, 5, 20, 1, '2025-11-14 21:54:37'),
(32, 'asdfadf', 'uploads/recipes/foods/691fc7323ab47_1763690290.jpg', 'uploads/videos/foods/691fc732427ca_1763690290.mp4', 'asdfasdfsdf', 5, 9, 50, 1, '2025-11-21 01:58:10');

-- --------------------------------------------------------

--
-- Table structure for table `ingredients`
--

CREATE TABLE `ingredients` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `recipe_type` enum('food','own_recipe') NOT NULL,
  `ingredient_name` varchar(255) NOT NULL,
  `quantity` varchar(100) DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `own_recipes`
--

CREATE TABLE `own_recipes` (
  `id` int(11) NOT NULL,
  `title` varchar(100) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `video` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `cuisine_id` int(11) DEFAULT NULL,
  `dish_type_id` int(11) DEFAULT NULL,
  `cooking_time` int(11) DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `is_public` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `own_recipes`
--

INSERT INTO `own_recipes` (`id`, `title`, `image`, `video`, `description`, `cuisine_id`, `dish_type_id`, `cooking_time`, `user_id`, `is_public`, `created_at`) VALUES
(6, 'Foody', 'uploads/recipes/own_recipes/6917c632a0260_1763165746.jpg', NULL, 'asdfjhasdvbiq lfnicbhkn m ', 5, 9, 20, 2, 0, '2025-11-15 00:15:46'),
(7, 'hasdkfh', 'uploads/recipes/own_recipes/6917d2638c4b7_1763168867.jpg', NULL, 'asdfasdfhwefg', 3, 3, 33, 4, 0, '2025-11-15 01:07:47'),
(8, 'adobong iro', 'uploads/recipes/own_recipes/691837e07e1bb_1763194848.jpg', NULL, 'juicylicious doggy dogs', 1, 1, 120, 5, 0, '2025-11-15 08:20:48'),
(9, 'ASDFASDF', 'uploads/recipes/own_recipes/691f4e544c02c_1763659348.jpg', NULL, 'asdf', 9, 8, 34, 2, 0, '2025-11-20 17:22:28'),
(10, 'asdfasdf', 'uploads/recipes/own_recipes/691f4e75d5302_1763659381.jpg', NULL, 'asdfasdfasdf', 5, 1, 34, 2, 0, '2025-11-20 17:23:01'),
(11, 'asdfasdf', 'uploads/recipes/own_recipes/691f4f11f217f_1763659537.jpg', NULL, 'asdfasdfasdf', 4, 10, 44, 4, 0, '2025-11-20 17:25:37'),
(12, 'fddddddddddd', 'uploads/recipes/own_recipes/691f51d50721d_1763660245.jpg', NULL, 'ddddddddddddd', 5, 7, 33, 2, 0, '2025-11-20 17:37:25'),
(13, 'post', 'uploads/recipes/own_recipes/691f53f2c8a53_1763660786.jpg', NULL, 'asdfasdf', 1, 9, 44, 2, 0, '2025-11-20 17:46:26');

-- --------------------------------------------------------

--
-- Table structure for table `recipe_ingredients`
--

CREATE TABLE `recipe_ingredients` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `ingredient_name` text NOT NULL,
  `source_table` enum('foods','own_recipes') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `recipe_ingredients`
--

INSERT INTO `recipe_ingredients` (`id`, `recipe_id`, `ingredient_name`, `source_table`, `created_at`) VALUES
(1, 15, '10–12 egg yolks', 'foods', '2025-11-14 13:10:40'),
(2, 15, '1 can (14 oz / 300 ml) condensed milk', 'foods', '2025-11-14 13:10:40'),
(3, 15, '1 can (12 oz / 354 ml) evaporated milk', 'foods', '2025-11-14 13:10:40'),
(4, 15, '1 cup sugar (for caramel)', 'foods', '2025-11-14 13:10:40'),
(5, 15, '1 tsp vanilla extract (optional)', 'foods', '2025-11-14 13:10:40'),
(7, 2, 'asdf', 'own_recipes', '2025-11-14 13:13:01'),
(13, 3, 'adsfasdf', 'own_recipes', '2025-11-14 13:59:20'),
(16, 16, '10–12 egg yolks', 'foods', '2025-11-14 14:06:30'),
(22, 18, 'sadfasdf', 'foods', '2025-11-14 19:26:11'),
(23, 19, 'yuts6di75687', 'foods', '2025-11-14 19:39:12'),
(34, 5, 'asdfasdf', 'own_recipes', '2025-11-14 20:39:23'),
(40, 17, 'Egg yolks', 'foods', '2025-11-14 20:41:49'),
(41, 17, 'Condensed milk', 'foods', '2025-11-14 20:41:49'),
(42, 17, 'Evaporated milk', 'foods', '2025-11-14 20:41:49'),
(43, 17, 'Sugar', 'foods', '2025-11-14 20:41:49'),
(44, 17, 'Vanilla', 'foods', '2025-11-14 20:41:49'),
(45, 21, 'Shrimp', 'foods', '2025-11-14 21:31:44'),
(46, 21, 'Butter', 'foods', '2025-11-14 21:31:44'),
(47, 21, 'Garlic', 'foods', '2025-11-14 21:31:44'),
(48, 21, 'Lemon', 'foods', '2025-11-14 21:31:44'),
(49, 21, 'Salt, pepper', 'foods', '2025-11-14 21:31:44'),
(50, 22, 'Chicken thighs', 'foods', '2025-11-14 21:35:57'),
(51, 22, 'soy sauce', 'foods', '2025-11-14 21:35:57'),
(52, 22, 'sugar', 'foods', '2025-11-14 21:35:57'),
(53, 22, 'mirin', 'foods', '2025-11-14 21:35:57'),
(54, 22, 'garlic', 'foods', '2025-11-14 21:35:57'),
(55, 23, 'Mushrooms', 'foods', '2025-11-14 21:38:44'),
(56, 23, 'butter', 'foods', '2025-11-14 21:38:44'),
(57, 23, 'onion', 'foods', '2025-11-14 21:38:44'),
(58, 23, 'broth', 'foods', '2025-11-14 21:38:44'),
(59, 23, 'cream', 'foods', '2025-11-14 21:38:44'),
(65, 25, 'Chicken', 'foods', '2025-11-14 21:48:01'),
(66, 25, 'soy sauce', 'foods', '2025-11-14 21:48:01'),
(67, 25, 'vinegar', 'foods', '2025-11-14 21:48:01'),
(68, 25, 'garlic', 'foods', '2025-11-14 21:48:01'),
(69, 25, 'bay leaves', 'foods', '2025-11-14 21:48:01'),
(70, 25, 'peppercorn', 'foods', '2025-11-14 21:48:01'),
(71, 26, 'Bread', 'foods', '2025-11-14 21:51:34'),
(72, 26, 'eggs', 'foods', '2025-11-14 21:51:34'),
(73, 26, 'milk', 'foods', '2025-11-14 21:51:34'),
(74, 26, 'cinnamon', 'foods', '2025-11-14 21:51:34'),
(75, 26, 'butter', 'foods', '2025-11-14 21:51:34'),
(82, 7, 'asdfasdf', 'own_recipes', '2025-11-15 01:07:47'),
(83, 6, 'asdbfhlakjlhkjfadksf.', 'own_recipes', '2025-11-15 06:26:20'),
(84, 8, 'iro', 'own_recipes', '2025-11-15 08:20:48'),
(85, 8, 'vegetables', 'own_recipes', '2025-11-15 08:20:48'),
(86, 8, 'pepper', 'own_recipes', '2025-11-15 08:20:48'),
(87, 8, 'soy sauce', 'own_recipes', '2025-11-15 08:20:48'),
(88, 8, 'oil', 'own_recipes', '2025-11-15 08:20:48'),
(101, 9, 'asdfasdf', 'own_recipes', '2025-11-20 17:22:28'),
(102, 10, 'asdfasdf', 'own_recipes', '2025-11-20 17:23:01'),
(103, 11, 'asdfasdf', 'own_recipes', '2025-11-20 17:25:37'),
(104, 12, 'asdfasdf', 'own_recipes', '2025-11-20 17:37:25'),
(105, 13, 'dfasdfasdf', 'own_recipes', '2025-11-20 17:46:26'),
(107, 29, 'asdfasdf', 'foods', '2025-11-21 00:33:42'),
(108, 30, 'asdf', 'foods', '2025-11-21 01:00:05'),
(109, 31, 'asdfsadf', 'foods', '2025-11-21 01:06:33'),
(120, 32, 'asdfasdfsd', 'foods', '2025-11-21 01:58:10'),
(121, 27, 'Ground chicken', 'foods', '2025-11-21 02:03:38'),
(122, 27, 'garlic', 'foods', '2025-11-21 02:03:38'),
(123, 27, 'chili', 'foods', '2025-11-21 02:03:38'),
(124, 27, 'soy sauce', 'foods', '2025-11-21 02:03:38'),
(125, 27, 'basil', 'foods', '2025-11-21 02:03:38');

-- --------------------------------------------------------

--
-- Table structure for table `recipe_steps`
--

CREATE TABLE `recipe_steps` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `step_description` text NOT NULL,
  `step_order` int(11) NOT NULL,
  `source_table` enum('foods','own_recipes') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `recipe_steps`
--

INSERT INTO `recipe_steps` (`id`, `recipe_id`, `step_description`, `step_order`, `source_table`, `created_at`) VALUES
(1, 15, 'Heat sugar in a saucepan over low heat until it melts and turns golden brown to make caramel.', 1, 'foods', '2025-11-14 13:10:40'),
(2, 15, 'Quickly pour the caramel into the lyanera, tilting to coat the bottom evenly. Let it cool and harden.', 2, 'foods', '2025-11-14 13:10:40'),
(3, 15, 'In a mixing bowl, whisk egg yolks gently (do not foam).', 3, 'foods', '2025-11-14 13:10:40'),
(4, 15, 'Add condensed milk and evaporated milk. Mix until well combined.', 4, 'foods', '2025-11-14 13:10:40'),
(5, 15, 'Strain the mixture to remove bubbles or lumps for a smooth texture.', 5, 'foods', '2025-11-14 13:10:40'),
(6, 15, 'Pour the custard mixture into the caramel-lined lyanera.', 6, 'foods', '2025-11-14 13:10:40'),
(7, 15, 'Cover with foil and steam for 30–40 minutes or until firm (or bake in a water bath at 350°F / 175°C).', 7, 'foods', '2025-11-14 13:10:40'),
(8, 15, 'Cool completely before unmolding onto a serving plate.', 8, 'foods', '2025-11-14 13:10:40'),
(9, 15, 'Serve chilled.', 9, 'foods', '2025-11-14 13:10:40'),
(11, 2, 'asdfasdf', 1, 'own_recipes', '2025-11-14 13:13:01'),
(17, 3, 'asdfasdfas', 1, 'own_recipes', '2025-11-14 13:59:20'),
(20, 16, 'Heat sugar in a saucepan over low heat until it melts and turns golden brown to make caramel.', 1, 'foods', '2025-11-14 14:06:30'),
(26, 18, 'asdfsadf', 1, 'foods', '2025-11-14 19:26:11'),
(27, 19, 'iuyutdyuifoiip', 1, 'foods', '2025-11-14 19:39:12'),
(38, 5, 'asdfasd', 1, 'own_recipes', '2025-11-14 20:39:23'),
(44, 17, 'Melt sugar in each llanera to form caramel; let set.', 1, 'foods', '2025-11-14 20:41:49'),
(45, 17, 'Mix yolks, condensed milk, evaporated milk, and vanilla gently.', 2, 'foods', '2025-11-14 20:41:49'),
(46, 17, 'Strain mixture into molds.', 3, 'foods', '2025-11-14 20:41:49'),
(47, 17, 'Cover with foil and steam for 30–40 minutes.', 4, 'foods', '2025-11-14 20:41:49'),
(48, 17, 'Cool completely, then chill before unmolding.', 5, 'foods', '2025-11-14 20:41:49'),
(49, 21, 'Melt butter in a pan.', 1, 'foods', '2025-11-14 21:31:44'),
(50, 21, 'Add garlic and sauté until fragrant.', 2, 'foods', '2025-11-14 21:31:44'),
(51, 21, 'Add shrimp and cook until pink.', 3, 'foods', '2025-11-14 21:31:44'),
(52, 21, 'Season with salt, pepper, and lemon.', 4, 'foods', '2025-11-14 21:31:44'),
(53, 21, 'Serve hot.', 5, 'foods', '2025-11-14 21:31:44'),
(54, 22, 'Mix soy sauce, sugar, mirin, and garlic.', 1, 'foods', '2025-11-14 21:35:57'),
(55, 22, 'Pan-sear chicken.', 2, 'foods', '2025-11-14 21:35:57'),
(56, 22, 'Pour sauce and simmer till thick.', 3, 'foods', '2025-11-14 21:35:57'),
(57, 22, 'Slice and serve over rice.', 4, 'foods', '2025-11-14 21:35:57'),
(58, 23, 'Sauté mushrooms, onion, and butter.', 1, 'foods', '2025-11-14 21:38:44'),
(59, 23, 'Add broth and simmer.', 2, 'foods', '2025-11-14 21:38:44'),
(60, 23, 'Blend until smooth.', 3, 'foods', '2025-11-14 21:38:44'),
(61, 23, 'Add cream and season.', 4, 'foods', '2025-11-14 21:38:44'),
(67, 25, 'Marinate chicken in soy sauce + garlic.', 1, 'foods', '2025-11-14 21:48:01'),
(68, 25, 'Sear chicken.', 2, 'foods', '2025-11-14 21:48:01'),
(69, 25, 'Add vinegar, bay leaves, peppercorn.', 3, 'foods', '2025-11-14 21:48:01'),
(70, 25, 'Simmer until tender.', 4, 'foods', '2025-11-14 21:48:01'),
(71, 26, 'Whisk eggs, milk, cinnamon.', 1, 'foods', '2025-11-14 21:51:34'),
(72, 26, 'Dip bread.', 2, 'foods', '2025-11-14 21:51:34'),
(73, 26, 'Cook in butter until golden.', 3, 'foods', '2025-11-14 21:51:34'),
(74, 26, 'Serve with syrup.', 4, 'foods', '2025-11-14 21:51:34'),
(80, 7, 'asdfads', 1, 'own_recipes', '2025-11-15 01:07:47'),
(81, 6, 'jahksdifklajs;dfk', 1, 'own_recipes', '2025-11-15 06:26:20'),
(82, 8, 'cook browny on a pot', 1, 'own_recipes', '2025-11-15 08:20:48'),
(93, 9, 'asdfasdf', 1, 'own_recipes', '2025-11-20 17:22:28'),
(94, 10, 'asdfasdf', 1, 'own_recipes', '2025-11-20 17:23:01'),
(95, 11, 'asdfasdfasdf', 1, 'own_recipes', '2025-11-20 17:25:37'),
(96, 12, 'asdfasdfas', 1, 'own_recipes', '2025-11-20 17:37:25'),
(97, 13, 'asdfasdfasdf', 1, 'own_recipes', '2025-11-20 17:46:26'),
(99, 29, 'asdfasdf', 1, 'foods', '2025-11-21 00:33:42'),
(100, 30, 'asdf', 1, 'foods', '2025-11-21 01:00:05'),
(101, 31, 'asdfasdfsdf', 1, 'foods', '2025-11-21 01:06:33'),
(110, 32, 'asdfasdfsd', 1, 'foods', '2025-11-21 01:58:10'),
(111, 27, 'Sauté garlic and chili.', 1, 'foods', '2025-11-21 02:03:38'),
(112, 27, 'Add ground chicken.', 2, 'foods', '2025-11-21 02:03:38'),
(113, 27, 'Add sauces.', 3, 'foods', '2025-11-21 02:03:38'),
(114, 27, 'Stir in basil and serve.', 4, 'foods', '2025-11-21 02:03:38');

-- --------------------------------------------------------

--
-- Table structure for table `recipe_utensils`
--

CREATE TABLE `recipe_utensils` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `utensil_name` varchar(255) NOT NULL,
  `source_table` enum('foods','own_recipes') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `recipe_utensils`
--

INSERT INTO `recipe_utensils` (`id`, `recipe_id`, `utensil_name`, `source_table`, `created_at`) VALUES
(1, 15, 'Lyanera (flan mold) or round baking tin', 'foods', '2025-11-14 13:10:40'),
(2, 15, 'Saucepan', 'foods', '2025-11-14 13:10:40'),
(3, 15, 'Mixing bowl', 'foods', '2025-11-14 13:10:40'),
(4, 15, 'Whisk', 'foods', '2025-11-14 13:10:40'),
(5, 15, 'Strainer', 'foods', '2025-11-14 13:10:40'),
(6, 15, 'Steamer or oven with water bath', 'foods', '2025-11-14 13:10:40'),
(7, 15, 'Spoon', 'foods', '2025-11-14 13:10:40'),
(9, 2, 'asdf', 'own_recipes', '2025-11-14 13:13:01'),
(15, 3, 'asdfasf', 'own_recipes', '2025-11-14 13:59:20'),
(18, 16, 'Lyanera (flan mold) or round baking tin', 'foods', '2025-11-14 14:06:30'),
(24, 18, 'sdfasdf', 'foods', '2025-11-14 19:26:11'),
(25, 19, 'hfshrjdtkfyguhl', 'foods', '2025-11-14 19:39:12'),
(36, 5, 'asdfasd', 'own_recipes', '2025-11-14 20:39:23'),
(42, 17, 'Steamer', 'foods', '2025-11-14 20:41:49'),
(43, 17, 'llanera molds', 'foods', '2025-11-14 20:41:49'),
(44, 17, 'whisk', 'foods', '2025-11-14 20:41:49'),
(45, 17, 'mixing bowl', 'foods', '2025-11-14 20:41:49'),
(46, 17, 'strainer', 'foods', '2025-11-14 20:41:49'),
(47, 21, 'Pan', 'foods', '2025-11-14 21:31:44'),
(48, 21, 'spatula', 'foods', '2025-11-14 21:31:44'),
(49, 21, 'bowl', 'foods', '2025-11-14 21:31:44'),
(50, 22, 'Pan', 'foods', '2025-11-14 21:35:57'),
(51, 22, 'bowl', 'foods', '2025-11-14 21:35:57'),
(52, 22, 'whisk', 'foods', '2025-11-14 21:35:57'),
(53, 23, 'Pot', 'foods', '2025-11-14 21:38:44'),
(54, 23, 'ladle', 'foods', '2025-11-14 21:38:44'),
(55, 23, 'blender', 'foods', '2025-11-14 21:38:44'),
(59, 25, 'Pot', 'foods', '2025-11-14 21:48:01'),
(60, 25, 'ladle', 'foods', '2025-11-14 21:48:01'),
(61, 26, 'Bowl', 'foods', '2025-11-14 21:51:34'),
(62, 26, 'whisk', 'foods', '2025-11-14 21:51:34'),
(63, 26, 'pan', 'foods', '2025-11-14 21:51:34'),
(67, 7, 'asdfads', 'own_recipes', '2025-11-15 01:07:47'),
(68, 7, 'asdfads', 'own_recipes', '2025-11-15 01:07:47'),
(69, 6, 'asjdfhgasdjlv;m n', 'own_recipes', '2025-11-15 06:26:20'),
(70, 8, 'kaldero', 'own_recipes', '2025-11-15 08:20:48'),
(71, 8, 'stove', 'own_recipes', '2025-11-15 08:20:48'),
(72, 8, 'mixing pan', 'own_recipes', '2025-11-15 08:20:48'),
(81, 9, 'asdfasdf', 'own_recipes', '2025-11-20 17:22:28'),
(82, 10, 'asdfasdf', 'own_recipes', '2025-11-20 17:23:01'),
(83, 11, 'asdfasdf', 'own_recipes', '2025-11-20 17:25:37'),
(84, 12, 'asdfasdf', 'own_recipes', '2025-11-20 17:37:25'),
(85, 13, 'asdfasdfas', 'own_recipes', '2025-11-20 17:46:26'),
(87, 29, 'asdfasdf', 'foods', '2025-11-21 00:33:42'),
(88, 30, 'asdf', 'foods', '2025-11-21 01:00:05'),
(89, 31, 'asdfsdf', 'foods', '2025-11-21 01:06:33'),
(94, 32, 'asdfasdfsdf', 'foods', '2025-11-21 01:58:10'),
(95, 27, 'Wok', 'foods', '2025-11-21 02:03:38'),
(96, 27, 'spatula', 'foods', '2025-11-21 02:03:38');

-- --------------------------------------------------------

--
-- Table structure for table `steps`
--

CREATE TABLE `steps` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `recipe_type` enum('food','own_recipe') NOT NULL,
  `step_number` int(11) NOT NULL,
  `step_description` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `nickname` varchar(50) NOT NULL,
  `gender` enum('Male','Female','Other') NOT NULL,
  `specified_gender` varchar(50) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `profile_picture` varchar(255) DEFAULT 'default_profile.png',
  `status` enum('user','admin') DEFAULT 'user',
  `theme` enum('light','dark') DEFAULT 'light',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `nickname`, `gender`, `specified_gender`, `password`, `profile_picture`, `status`, `theme`, `created_at`) VALUES
(1, 'Admin123', 'admin@gmail.com', 'Admin', 'Male', '', '$2y$10$n1rpIxlsF5NrpcKzsqAqc.dLW.zaxuXg7lhgUf3XMHKIzo1/EX4Le', 'default_profile.png', 'admin', 'light', '2025-11-13 16:45:08'),
(2, 'vance123', 'vance@gmail.com', 'bansi', 'Male', '', '$2y$10$ejLuGUOCrnUEKqbfOZovE.3eiy4NNhrNLOmUJXbpv8zS98jp.sgLS', 'default_profile.png', 'user', 'light', '2025-11-13 17:02:08'),
(3, 'Test3', 'Test3@gmail.com', 'Test3', 'Male', '', '$2y$10$S1JgupaqiHsXtwOMl7/b8OHj7eaxHpI2T2ZuKtsYKoUCOjxeYrRJm', 'default_profile.png', 'user', 'light', '2025-11-14 05:49:30'),
(4, 'Alcaya123', 'alcaya@gmail.com', 'Viola', 'Male', '', '$2y$10$s86sktA0CQ4w8MJGo2tSueCWbOPwBTp6VYvGIbQSd3ipsH.zl3Wp6', 'default_profile.png', 'user', 'light', '2025-11-15 01:06:09'),
(5, 'joseph', 'joseph@gmail.com', 'joseph', 'Male', '', '$2y$10$wfbWBUG8lh0/k8bhziAa1OX/JHUztyPkWDysZXxrCeqPOI5oVNx7i', 'default_profile.png', 'user', 'light', '2025-11-15 08:16:49');

-- --------------------------------------------------------

--
-- Table structure for table `user_history`
--

CREATE TABLE `user_history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `action_type` enum('view_food','search','add_favorite','remove_favorite','add_recipe','edit_profile','change_password') DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `utensils`
--

CREATE TABLE `utensils` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `recipe_type` enum('food','own_recipe') NOT NULL,
  `utensil_name` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cuisines`
--
ALTER TABLE `cuisines`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `dish_types`
--
ALTER TABLE `dish_types`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `food_id` (`food_id`),
  ADD KEY `own_recipe_id` (`own_recipe_id`);

--
-- Indexes for table `foods`
--
ALTER TABLE `foods`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cuisine_id` (`cuisine_id`),
  ADD KEY `dish_type_id` (`dish_type_id`),
  ADD KEY `added_by` (`added_by`);

--
-- Indexes for table `ingredients`
--
ALTER TABLE `ingredients`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `own_recipes`
--
ALTER TABLE `own_recipes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cuisine_id` (`cuisine_id`),
  ADD KEY `dish_type_id` (`dish_type_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `recipe_ingredients`
--
ALTER TABLE `recipe_ingredients`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `recipe_steps`
--
ALTER TABLE `recipe_steps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `recipe_utensils`
--
ALTER TABLE `recipe_utensils`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `steps`
--
ALTER TABLE `steps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_history`
--
ALTER TABLE `user_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `utensils`
--
ALTER TABLE `utensils`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cuisines`
--
ALTER TABLE `cuisines`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `dish_types`
--
ALTER TABLE `dish_types`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=102;

--
-- AUTO_INCREMENT for table `foods`
--
ALTER TABLE `foods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `ingredients`
--
ALTER TABLE `ingredients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `own_recipes`
--
ALTER TABLE `own_recipes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `recipe_ingredients`
--
ALTER TABLE `recipe_ingredients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=126;

--
-- AUTO_INCREMENT for table `recipe_steps`
--
ALTER TABLE `recipe_steps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=115;

--
-- AUTO_INCREMENT for table `recipe_utensils`
--
ALTER TABLE `recipe_utensils`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=97;

--
-- AUTO_INCREMENT for table `steps`
--
ALTER TABLE `steps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `user_history`
--
ALTER TABLE `user_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `utensils`
--
ALTER TABLE `utensils`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`),
  ADD CONSTRAINT `favorites_ibfk_3` FOREIGN KEY (`own_recipe_id`) REFERENCES `own_recipes` (`id`);

--
-- Constraints for table `foods`
--
ALTER TABLE `foods`
  ADD CONSTRAINT `foods_ibfk_1` FOREIGN KEY (`cuisine_id`) REFERENCES `cuisines` (`id`),
  ADD CONSTRAINT `foods_ibfk_2` FOREIGN KEY (`dish_type_id`) REFERENCES `dish_types` (`id`),
  ADD CONSTRAINT `foods_ibfk_3` FOREIGN KEY (`added_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `own_recipes`
--
ALTER TABLE `own_recipes`
  ADD CONSTRAINT `own_recipes_ibfk_1` FOREIGN KEY (`cuisine_id`) REFERENCES `cuisines` (`id`),
  ADD CONSTRAINT `own_recipes_ibfk_2` FOREIGN KEY (`dish_type_id`) REFERENCES `dish_types` (`id`),
  ADD CONSTRAINT `own_recipes_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `user_history`
--
ALTER TABLE `user_history`
  ADD CONSTRAINT `user_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
