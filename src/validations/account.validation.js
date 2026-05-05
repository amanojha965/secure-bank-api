import Joi from "joi";

export const createAccountSchema = Joi.object({
  accountType: Joi.string().valid("savings", "current").required(),
});
