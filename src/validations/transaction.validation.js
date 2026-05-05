import Joi from "joi";

export const depositSchema = Joi.object({
  accountId: Joi.string().hex().length(24).required(),
  amount: Joi.number().positive().min(1).required(),
});

export const withdrawSchema = Joi.object({
  accountId: Joi.string().hex().length(24).required(),
  amount: Joi.number().positive().min(1).required(),
});

export const transferSchema = Joi.object({
  fromAccount: Joi.string().hex().length(24).required(),
  toAccount: Joi.string().hex().length(24).required(),
  amount: Joi.number().positive().min(1).required(),
});
