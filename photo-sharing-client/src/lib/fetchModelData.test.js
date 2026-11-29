import fetchModel from "./fetchModelData";

afterEach(() => { global.fetch.mockRestore(); });

test("fetchModel returns parsed JSON", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ value: 1 }) });
  await expect(fetchModel("/test/info")).resolves.toEqual({ value: 1 });
  expect(global.fetch).toHaveBeenCalledWith("/test/info", undefined);
});

test("fetchModel rejects HTTP errors", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({ message: "User not found." }) });
  await expect(fetchModel("/user/missing")).rejects.toThrow("HTTP 404");
});
