import Account from "../models/account.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export const createAccount = async (req, res, next) => {
  try {
    const { accountType } = req.body;

    const account = await Account.create({
      userId: req.user._id,
      accountType,
      balance: 0,
    });

    return sendResponse(res, 201, "Account created successfully", account);
  } catch (error) {
    next(error);
  }
};

export const myAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find({ userId: req.user._id }).populate("userId", "name email role");
    return sendResponse(res, 200, "My accounts fetched successfully", accounts);
  } catch (error) {
    next(error);
  }
};

export const getAllAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find().populate("userId", "name email role");
    return sendResponse(res, 200, "All accounts fetched successfully", accounts);
  } catch (error) {
    next(error);
  }
};
