import { prisma } from "@/lib/prisma";

/**
 * Atomically approves a PENDING deposit request, increments user balance,
 * and inserts a DEPOSIT wallet transaction. Prevents double-crediting.
 */
export async function approveDepositTransaction(params: {
  depositId: number;
  source: string;
  bankReference?: string;
  adminNote?: string;
  overrideAmount?: number;
}) {
  return prisma.$transaction(async (tx) => {
    if (params.bankReference) {
      const duplicateRef = await tx.depositRequest.findFirst({
        where: {
          bankReference: params.bankReference,
          status: "APPROVED",
        },
        select: { id: true },
      });
      if (duplicateRef) {
        throw new Error("DUPLICATE_BANK_REFERENCE");
      }
    }

    const reqRow = await tx.depositRequest.findUnique({
      where: { id: params.depositId },
      include: {
        user: { select: { id: true, username: true, email: true } },
      },
    });
    if (!reqRow) {
      throw new Error("DEPOSIT_NOT_FOUND");
    }

    const claimed = await tx.depositRequest.updateMany({
      where: { id: reqRow.id, status: "PENDING" },
      data: {
        status: "APPROVED",
        source: params.source,
        bankReference: params.bankReference ?? reqRow.bankReference,
        adminNote: params.adminNote ?? reqRow.adminNote,
        approvedAt: new Date(),
      },
    });

    if (claimed.count === 0) {
      throw new Error("ALREADY_PROCESSED");
    }

    const creditAmount =
      params.overrideAmount && params.overrideAmount > 0
        ? Math.round(params.overrideAmount)
        : reqRow.amount;

    const updatedUser = await tx.user.update({
      where: { id: reqRow.userId },
      data: { balance: { increment: creditAmount } },
      select: { balance: true },
    });

    await tx.walletTransaction.create({
      data: {
        userId: reqRow.userId,
        type: "DEPOSIT",
        amount: creditAmount,
        balanceAfter: updatedUser.balance,
        description: `Nạp ví (${reqRow.depositCode}) — ${params.source}`,
      },
    });

    const updatedDeposit = await tx.depositRequest.findUnique({
      where: { id: reqRow.id },
      include: {
        user: { select: { username: true, email: true } },
      },
    });

    return {
      deposit: updatedDeposit!,
      balance: updatedUser.balance,
    };
  });
}
