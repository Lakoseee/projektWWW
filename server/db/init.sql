-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: fisherman
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `catch_comments`
--

DROP TABLE IF EXISTS `catch_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `catch_comments` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `catch_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `body` text NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_cc_catch_created` (`catch_id`,`created_at`),
  KEY `idx_cc_user_created` (`user_id`,`created_at`),
  CONSTRAINT `fk_cc_catch` FOREIGN KEY (`catch_id`) REFERENCES `catches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cc_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `catch_comments`
--

LOCK TABLES `catch_comments` WRITE;
/*!40000 ALTER TABLE `catch_comments` DISABLE KEYS */;
INSERT INTO `catch_comments` VALUES (4,4,2,'mega rybka, pozdro 💪','2026-01-22 21:50:29'),(5,4,2,'2 kom','2026-01-22 21:50:43'),(6,4,2,'3 kom','2026-01-22 21:50:45'),(7,4,2,'4 kom','2026-01-22 21:50:48'),(8,4,2,'5 kom','2026-01-22 21:50:50'),(9,4,2,'6 kom','2026-01-22 21:50:53');
/*!40000 ALTER TABLE `catch_comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `catches`
--

DROP TABLE IF EXISTS `catches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `catches` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `fish_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `length_cm` int(11) NOT NULL,
  `weight_kg` decimal(6,2) DEFAULT NULL,
  `place` varchar(200) NOT NULL,
  `catch_date` date NOT NULL,
  `note` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_catches_fish_date` (`fish_id`,`catch_date`),
  KEY `idx_catches_user_date` (`user_id`,`catch_date`),
  KEY `idx_catches_fish_length` (`fish_id`,`length_cm`),
  CONSTRAINT `fk_catches_fish` FOREIGN KEY (`fish_id`) REFERENCES `fish` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_catches_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `catches`
--

LOCK TABLES `catches` WRITE;
/*!40000 ALTER TABLE `catches` DISABLE KEYS */;
INSERT INTO `catches` VALUES (4,9,2,80,10.00,'Rymanów','2025-06-17',NULL,'2026-01-22 21:50:08');
/*!40000 ALTER TABLE `catches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `favorites` (
  `user_id` bigint(20) NOT NULL,
  `fish_id` bigint(20) NOT NULL,
  `created_at` datetime NOT NULL,
  KEY `fk_fav_user` (`user_id`),
  KEY `idx_fav_fish` (`fish_id`),
  CONSTRAINT `fk_fav_fish` FOREIGN KEY (`fish_id`) REFERENCES `fish` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fish`
--

DROP TABLE IF EXISTS `fish`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `fish` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `common_name` varchar(120) NOT NULL,
  `latin_name` varchar(160) NOT NULL,
  `environment` varchar(20) NOT NULL,
  `type` varchar(20) NOT NULL,
  `max_length_cm` int(11) DEFAULT NULL,
  `max_weight_kg` decimal(6,2) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `occurrence` text DEFAULT NULL,
  `CURIOSITIES` text DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `created_by` bigint(20) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_fish_created_by` (`created_by`),
  KEY `idx_fish_common_name` (`common_name`),
  KEY `idx_fish_env_type` (`environment`,`type`),
  CONSTRAINT `fk_fish_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fish`
--

LOCK TABLES `fish` WRITE;
/*!40000 ALTER TABLE `fish` DISABLE KEYS */;
INSERT INTO `fish` VALUES (4,'Szczupak','Esox lucius','fresh','predatory',150,25.00,'Drapieżna ryba słodkowodna o wydłużonym ciele i ogromnym apetycie.','Jeziora, rzeki, kanały; roślinność przybrzeżna.','Często poluje z zasadzki – potrafi stać nieruchomo w trzcinach.','https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Esox_lucius_%28Pieni%29.jpg/640px-Esox_lucius_%28Pieni%29.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:38:16'),(5,'Sandacz','Sander lucioperca','fresh','predatory',130,20.00,'Drapieżnik preferujący głębszą wodę i półmrok.','Duże rzeki i jeziora, często twardsze dno.','Ma świetny wzrok w słabym świetle.','https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Sander_lucioperca_%28Pieni%29.jpg/640px-Sander_lucioperca_%28Pieni%29.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:37:00'),(6,'Okoń','Perca fluviatilis','fresh','predatory',60,3.00,'Popularny drapieżnik, tworzy stada – szczególnie młode osobniki.','Jeziora i rzeki w całej Polsce.','Pasy na ciele pomagają mu maskować się wśród roślin.','https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Perca_fluviatilis-female_Siverskiy_Donets_River_Ukraine.jpg/640px-Perca_fluviatilis-female_Siverskiy_Donets_River_Ukraine.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:36:09'),(7,'Sum','Silurus glanis','fresh','predatory',250,100.00,'Największy drapieżnik słodkowodny w Polsce.','Duże rzeki i zaporówki, głębokie doły.','Aktywny głównie nocą; ma wąsy czuciowe.','https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Silurus_glanis1.jpg/640px-Silurus_glanis1.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:37:45'),(8,'Pstrąg potokowy','Salmo trutta fario','fresh','predatory',70,6.00,'Ryba lubiąca zimną, czystą i dobrze natlenioną wodę.','Górskie potoki i rzeki.','Ubarwienie zależy od środowiska – potrafi się mocno różnić.','https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Bachforelle_Zeichnung.jpg/640px-Bachforelle_Zeichnung.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:36:29'),(9,'Karp','Cyprinus carpio','fresh','other',120,35.00,'Ryba karpiowata, spokojna, żerująca przy dnie.','Stawy, jeziora, wolne odcinki rzek.','Potrafi „ryć” w dnie w poszukiwaniu pokarmu.','https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Common_carp.jpg/640px-Common_carp.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:33:38'),(10,'Leszcz','Abramis brama','fresh','other',80,8.00,'Jedna z najczęstszych ryb spokojnego żeru.','Jeziora i wolne rzeki.','Często tworzy duże stada i żeruje przy dnie.','https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Braxen%2C_Iduns_kokbok.jpg/640px-Braxen%2C_Iduns_kokbok.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:34:02'),(11,'Węgorz','Anguilla anguilla','mixed','predatory',130,6.00,'Tajemnicza ryba wędrowna – większość życia spędza w wodach śródlądowych.','Jeziora i rzeki; rozmnaża się daleko w oceanie.','Wędrówka tarłowa do Morza Sargassowego to jedna z największych zagadek natury.','https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Anguilla_japonica_1856.jpg/640px-Anguilla_japonica_1856.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:38:42'),(12,'Łosoś atlantycki','Salmo salar','mixed','predatory',150,30.00,'Ryba wędrowna – dorasta w morzu, a na tarło wraca do rzek.','Morze + rzeki (wędrówki tarłowe).','Słynie z niezwykłej orientacji w trakcie powrotu do rzek.','https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Atlantic_salmon_fish.jpg/640px-Atlantic_salmon_fish.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:34:45'),(13,'Dorsz','Gadus morhua','salt','predatory',200,40.00,'Klasyczna ryba morska, ważna gospodarczo.','Morza chłodne i umiarkowane (także Bałtyk).','W Bałtyku rośnie wolniej niż w Atlantyku.','https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Atlantic_cod.jpg/640px-Atlantic_cod.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:32:15'),(14,'Makrela','Scomber scombrus','salt','predatory',60,2.00,'Szybka, stadna ryba morska.','Morze Północne i Atlantyk; czasem spotykana w okolicy Bałtyku.','Jest bardzo szybka i ma opływowy kształt.','https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Scomber_scombrus_%28Pieni%29.jpg/640px-Scomber_scombrus_%28Pieni%29.jpg',1,'2026-01-22 21:28:54','2026-01-22 21:35:16'),(15,'Flądra','Platichthys flesus','salt','other',50,2.50,'Ryba płaska, żyjąca przy dnie.','Bałtyk, ujścia rzek, strefa przybrzeżna.','Oba oczy ma po jednej stronie głowy – przystosowanie do życia na dnie.','https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Platichthys_flesus%2C_arrainak.eus.png/640px-Platichthys_flesus%2C_arrainak.eus.png',1,'2026-01-22 21:28:54','2026-01-22 21:32:51');
/*!40000 ALTER TABLE `fish` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `display_name` varchar(120) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'user',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@admin.pl','admin','Admin','admin','2026-01-19 11:44:27','2026-01-19 11:44:27'),(2,'test@test.pl','$2b$10$BgdXTJuvpIj.Tm/JB3SN4.3t0c/oS4D4dMB/ZXkE7SXfPm.RqqrgS','Test','admin','2026-01-19 22:52:53','2026-01-19 22:52:53');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-01-22 22:31:09
