import Account from "../models/account.model.js";

export const checkBalance = async (userId, accountId, amount) => {
  const account = await Account.findOne({ _id: accountId, userId });

  if (!account) {
    const error = new Error("Account not found or you are not the owner of this account");
    error.statusCode = 404;
    throw error;
  }

  if (account.balance < amount) {
    const error = new Error("Insufficient balance");
    error.statusCode = 400;
    throw error;
  }

  return account;
};
