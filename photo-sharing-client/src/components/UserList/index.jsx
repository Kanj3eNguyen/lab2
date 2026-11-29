import React, { useEffect, useState } from "react";
import { Alert, Chip, CircularProgress, Divider, List, ListItem, ListItemButton, ListItemText, Stack, Typography } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserList() {
  const location = useLocation();
  const userId = location.pathname.split("/")[2];
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [countsByUser, setCountsByUser] = useState(null);
  const [countError, setCountError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    fetchModel("/user/list", options)
      .then((data) => {
        if (!controller.signal.aborted) setUsers(data);
      })
      .catch((reason) => {
        if (!controller.signal.aborted) setError(reason.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    fetchModel("/user/counts", options)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCountsByUser(new Map(data.map((counts) => [counts._id, counts])));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCountError("Unable to load photo and comment counts.");
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="user-list">
      <Typography variant="overline" className="user-list-heading">PEOPLE</Typography>
      {loading && <CircularProgress size={24} className="user-list-loading" aria-label="Loading people" />}
      {error && <Alert severity="error">{error}</Alert>}
      {countError && <Alert severity="warning">{countError}</Alert>}
      <List disablePadding>
        {users.map((user) => {
          const name = `${user.first_name} ${user.last_name}`;
          const counts = countsByUser?.get(user._id);
          return (
            <React.Fragment key={user._id}>
              <ListItem disablePadding>
                <ListItemButton component={Link} to={`/users/${user._id}`} selected={userId === user._id}>
                  <ListItemText primary={name} />
                </ListItemButton>
                {counts && (
                  <Stack className="user-list-counts" direction="row" spacing={0.5}>
                    <Chip
                      component={Link}
                      to={`/photos/${user._id}`}
                      size="small"
                      color="success"
                      label={counts.photo_count}
                      aria-label={`Photos by ${name} (${counts.photo_count})`}
                      clickable
                    />
                    <Chip
                      component={Link}
                      to={`/comments/${user._id}`}
                      size="small"
                      color="error"
                      label={counts.comment_count}
                      aria-label={`Comments by ${name} (${counts.comment_count})`}
                      clickable
                    />
                  </Stack>
                )}
              </ListItem>
              <Divider component="li" />
            </React.Fragment>
          );
        })}
      </List>
    </div>
  );
}

export default UserList;
