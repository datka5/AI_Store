export interface VietBankOption {
  code: string;
  name: string;
}

export const VIET_BANKS: VietBankOption[] = [
  { code: "MB", name: "MBBank (Ngân hàng Quân đội)" },
  { code: "VCB", name: "Vietcombank" },
  { code: "TCB", name: "Techcombank" },
  { code: "ACB", name: "ACB (Á Châu)" },
  { code: "BIDV", name: "BIDV" },
  { code: "ICB", name: "VietinBank" },
  { code: "TPB", name: "TPBank" },
  { code: "VPB", name: "VPBank" },
  { code: "STB", name: "Sacombank" },
  { code: "OCB", name: "OCB" },
  { code: "MSB", name: "MSB" },
  { code: "VIB", name: "VIB" },
];

export function getBankLabel(code: string): string {
  const found = VIET_BANKS.find(
    (b) => b.code.toUpperCase() === code.trim().toUpperCase()
  );
  return found ? found.name : code || "Ngân hàng";
}

export function buildVietQrUrl(params: {
  bankCode: string;
  bankAccount: string;
  bankAccountName: string;
  amount: number;
  description: string;
}): string {
  const code = params.bankCode.trim();
  const account = params.bankAccount.replace(/\s+/g, "");
  if (!code || !account) return "";

  const search = new URLSearchParams({
    amount: String(Math.max(0, Math.round(params.amount))),
    addInfo: params.description.trim(),
  });
  if (params.bankAccountName.trim()) {
    search.set("accountName", params.bankAccountName.trim());
  }

  return `https://img.vietqr.io/image/${encodeURIComponent(code)}-${encodeURIComponent(account)}-compact2.png?${search.toString()}`;
}
