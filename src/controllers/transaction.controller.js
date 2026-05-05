import mongoose from "mongoose";
import Account from "../models/account.model.js";
import Transaction from "../models/transaction.model.js";
import { checkBalance } from "../utils/checkBalance.js";
import { sendResponse } from "../utils/sendResponse.js";

export const depositMoney = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { accountId, amount } = req.body;

    const account = await Account.findOne({ _id: accountId, userId: req.user._id }).session(session);
    if (!account) {
      throw Object.assign(new Error("Account not found or unauthorized"), { statusCode: 404 });
    }

    account.balance += amount;
    await account.save({ session });

    const transaction = await Transaction.create(
      [
        {
          fromAccount: null,
          toAccount: account._id,
          amount,
          type: "deposit",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return sendResponse(res, 200, "Money deposited successfully", {
      account,
      transaction: transaction[0],
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

export const withdrawMoney = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { accountId, amount } = req.body;

    const account = await checkBalance(req.user._id, accountId, amount);
    account.balance -= amount;
    await account.save({ session });

    const transaction = await Transaction.create(
      [
        {
          fromAccount: account._id,
          toAccount: null,
          amount,
          type: "withdraw",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return sendResponse(res, 200, "Money withdrawn successfully", {
      account,
      transaction: transaction[0],
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

export const transferMoney = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { fromAccount, toAccount, amount } = req.body;

    if (fromAccount === toAccount) {
      throw Object.assign(new Error("Sender and receiver accounts cannot be same"), { statusCode: 400 });
    }

    const senderAccount = await checkBalance(req.user._id, fromAccount, amount);
    const receiverAccount = await Account.findById(toAccount).session(session);

    if (!receiverAccount) {
      throw Object.assign(new Error("Receiver account not found"), { statusCode: 404 });
    }

    senderAccount.balance -= amount;
    receiverAccount.balance += amount;

    await senderAccount.save({ session });
    await receiverAccount.save({ session });

    const transaction = await Transaction.create(
      [
        {
          fromAccount: senderAccount._id,
          toAccount: receiverAccount._id,
          amount,
          type: "transfer",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return sendResponse(res, 200, "Money transferred successfully", {
      senderAccount,
      receiverAccount,
      transaction: transaction[0],
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

export const myTransactionHistory = async (req, res, next) => {
  try {
    const myAccounts = await Account.find({ userId: req.user._id }).select("_id");
    const accountIds = myAccounts.map((account) => account._id);

    const transactions = await Transaction.find({
      $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }],
    })
      .populate("fromAccount", "accountType balance")
      .populate("toAccount", "accountType balance")
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, "Transaction history fetched successfully", transactions);
  } catch (error) {
    next(error);
  }
};
