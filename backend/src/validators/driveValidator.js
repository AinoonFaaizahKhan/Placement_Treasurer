// src/validators/driveValidator.js

import Joi from "joi";

/**
 * ➕ Add Recruitment Drive Schema
 */
export const addDriveSchema = Joi.object({
  batch_year: Joi.number().integer().min(2000).max(2100).required(),
  ctc_package: Joi.string().trim().max(100).required(),
  description: Joi.string().trim().required(),
});

/**
 * ➕ Upload Program Schema
 */
export const uploadProgramSchema = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  difficulty: Joi.string().valid("easy", "medium", "hard").default("medium"),
  constraints_text: Joi.string().trim().allow(""),
  time_limit_ms: Joi.number().integer().min(100).max(10000).default(2000),
  memory_limit_mb: Joi.number().integer().min(1).max(1024).default(256),
  supported_languages: Joi.alternatives().try(
    Joi.array().items(Joi.string()),
    Joi.string() // Accept string if it's sent as JSON
  ).required(),
  testCases: Joi.array().items(
    Joi.object({
      input_data: Joi.string().required(),
      expected_output: Joi.string().required(),
      display_order: Joi.number().integer().default(1),
      is_private: Joi.boolean().default(false)
    })
  ).min(1).required(),
});

/**
 * ➕ Upload Feedback Schema
 */
export const uploadFeedbackByEmailSchema = Joi.object({
  email: Joi.string().email().required(),
  is_selected: Joi.alternatives().try(
    Joi.number().valid(0, 1),
    Joi.string().valid("0", "1")
  ).default(0),

  pdf_url: Joi.string().required()
});

