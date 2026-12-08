import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { exportCardsExcel, filterCards, printCards } from "@/services/cardService";
import authorizedRequest from "@/utils/authorizedRequest";

vi.mock("@/utils/authorizedRequest", () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock("file-saver", () => ({ saveAs: vi.fn() }));

describe("cardService – datumy ve filtru", () => {
  // V UTC by se chyba neprojevila, proto test běží v českém čase.
  beforeAll(() => {
    vi.stubEnv("TZ", "Europe/Prague");
  });
  afterAll(() => {
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    vi.mocked(authorizedRequest.get).mockResolvedValue({ data: [] });
    vi.mocked(authorizedRequest.post).mockResolvedValue({ data: "" });
  });

  const query = () => ({ purchasedAfter: new Date(2026, 0, 1), includeWriteOff: false });
  const expected = { purchasedAfter: "2026-01-01", includeWriteOff: false };

  it("export do Excelu posílá lokální datum", async () => {
    await exportCardsExcel(query());
    expect(authorizedRequest.post).toHaveBeenLastCalledWith("/card/export-excel", expected, { responseType: "blob" });
  });

  it("tisk štítků posílá lokální datum", async () => {
    await printCards(query(), true);
    expect(authorizedRequest.post).toHaveBeenLastCalledWith("/card/print?printCloud=true", expected);
  });

  it("filtrování seznamu posílá lokální datum", async () => {
    await filterCards(query());
    expect(authorizedRequest.get).toHaveBeenLastCalledWith("/card/filter", {
      params: { purchasedAfter: "2026-01-01", includeWriteOff: "false" },
    });
  });
});
