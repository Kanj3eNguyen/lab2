import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";
import models from "./modelData/models";

const user = models.userListModel()[0];
const photos = models.photoOfUserModel(user._id);
const commentsByUser = photos.flatMap((photo) => (photo.comments || [])
  .filter((comment) => comment.user._id === user._id)
  .map((comment) => ({ ...comment, photo })));

beforeEach(() => {
  window.history.pushState({}, "", `/users/${user._id}`);
  global.fetch = jest.fn((url) => {
    let data;
    if (url === "/user/list") data = models.userListModel();
    else if (url === "/user/counts") {
      data = [{ _id: user._id, photo_count: photos.length, comment_count: commentsByUser.length }];
    } else if (url === `/user/${user._id}/comments`) data = commentsByUser;
    else if (url.startsWith("/user/")) data = models.userModel(url.split("/").pop());
    else if (url.startsWith("/photosOfUser/")) data = models.photoOfUserModel(url.split("/").pop());
    return Promise.resolve({ ok: Boolean(data), status: data ? 200 : 404, json: async () => data });
  });
});

afterEach(() => { global.fetch.mockRestore(); });

test("shows profile, gallery, comments, and commenter links", async () => {
  render(<App />);
  expect(await screen.findByRole("heading", { name: "Ian Malcolm" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "View photos" }));
  expect(await screen.findByRole("heading", { name: "Photos of Ian Malcolm" })).toBeInTheDocument();
  expect(screen.getAllByRole("img")).toHaveLength(photos.length);
  expect(screen.getByText(/Life finds a way/)).toBeInTheDocument();
  expect(within(screen.getByText(/Life finds a way/).closest(".photo-comment"))
    .getByRole("link", { name: "Ian Malcolm" })).toHaveAttribute("href", `/users/${user._id}`);
});

test("a direct photo URL shows every photo", async () => {
  window.history.pushState({}, "", `/photos/${user._id}`);
  render(<App />);
  await screen.findByRole("heading", { name: "Photos of Ian Malcolm" });
  expect(screen.getAllByRole("img")).toHaveLength(photos.length);
});

test("the comment count opens comment history and links to the exact photo", async () => {
  render(<App />);
  const badge = await screen.findByRole("link", { name: `Comments by Ian Malcolm (${commentsByUser.length})` });
  fireEvent.click(badge);
  await screen.findByRole("heading", { name: "Comments by Ian Malcolm" });

  const { comment, photo } = commentsByUser[0];
  fireEvent.click(screen.getByRole("link", { name: comment }));
  await screen.findByRole("heading", { name: "Photos of Ian Malcolm" });
  expect(screen.getByRole("img")).toHaveAttribute("src", `/images/${photo.file_name}`);
  expect(screen.getByText(comment)).toBeInTheDocument();
  expect(window.location.pathname).toBe(`/photos/${user._id}/${photo._id}`);
});
