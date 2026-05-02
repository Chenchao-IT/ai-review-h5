CREATE TABLE IF NOT EXISTS `h5_assessment` (
  `id` varchar(64) NOT NULL COMMENT '测评项目唯一ID (如: h5_mbti_001)',
  `title` varchar(128) NOT NULL COMMENT '测评标题',
  `ui_theme` varchar(64) DEFAULT 'default' COMMENT '前端渲染主题 (如: glassmorphism)',
  `questions_config` json NOT NULL COMMENT '核心：动态题库配置 (JSON格式)',
  `status` tinyint(1) DEFAULT '0' COMMENT '状态: 0-草稿, 1-已发布, 2-已下线',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted` tinyint(1) DEFAULT '0' COMMENT '逻辑删除标识',
  PRIMARY KEY (`id`),
  KEY `idx_status_deleted` (`status`,`is_deleted`),
  KEY `idx_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='H5测评项目主表';

CREATE TABLE IF NOT EXISTS `track_event` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '自增主键',
  `event_id` varchar(64) NOT NULL COMMENT '事件标识 (如: btn_click, page_view)',
  `page_id` varchar(64) NOT NULL COMMENT '所属页面/项目ID',
  `anonymous_id` varchar(128) NOT NULL COMMENT '前端生成的匿名设备指纹',
  `properties` json DEFAULT NULL COMMENT '核心：灵活扩展属性 (如: 耗时, 选项等 JSON)',
  `client_ip` varchar(64) DEFAULT NULL COMMENT '客户端IP',
  `client_timestamp` bigint NOT NULL COMMENT '前端实际上报时间戳',
  `server_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '服务器接收时间',
  PRIMARY KEY (`id`),
  KEY `idx_page_ano` (`page_id`,`anonymous_id`),
  KEY `idx_event_id` (`event_id`),
  KEY `idx_page_event_time` (`page_id`,`event_id`,`server_time`),
  KEY `idx_server_time` (`server_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='前端行为埋点数据表';

CREATE TABLE IF NOT EXISTS `assessment_record` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '自增主键',
  `assessment_id` varchar(64) NOT NULL COMMENT '关联测评项目ID',
  `anonymous_id` varchar(128) NOT NULL COMMENT '匿名设备指纹',
  `raw_answers` json NOT NULL COMMENT '用户原始答卷内容 (JSON)',
  `cost_time_ms` int DEFAULT '0' COMMENT '总答题耗时(毫秒)',
  `result_code` varchar(64) DEFAULT NULL COMMENT '结果代码 (如: INTJ)',
  `result_summary` text COMMENT 'AI生成的解析摘要',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '完成时间',
  PRIMARY KEY (`id`),
  KEY `idx_assess_ano` (`assessment_id`,`anonymous_id`),
  KEY `idx_result_code` (`result_code`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户答题结果记录表';
