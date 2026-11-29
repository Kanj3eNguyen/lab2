import React, { useEffect, useState } from "react";
import { Alert, Box, CircularProgress, List, ListItem, ListItemButton, ListItemText, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

export default function UserComments() {
  const { userId } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const id = encodeURIComponent(userId);
    const options = { signal: controller.signal };

    Promise.all([
      fetchModel(`/user/${id}`, options),
      fetchModel(`/user/${id}/comments`, options),
    ]).then(([user, comments]) => {
      if (!controller.signal.aborted) setResult({ userId, user, comments });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ userId, error: error.message });
    });
    return () => controller.abort();
  }, [userId]);

  if (result?.userId !== userId) return <CircularProgress aria-label="Loading comments" />;
  if (result.error) return <Alert severity="error">{result.error}</Alert>;

  const { user, comments } = result;
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Comments by {user.first_name} {user.last_name}
      </Typography>
      {comments.length === 0 && <Typography>This user has not written any comments.</Typography>}
      <List disablePadding>
        {comments.map(({ _id, comment, photo }) => (
          <ListItem key={_id} disablePadding divider>
            <ListItemButton component={Link} to={`/photos/${photo.user_id}/${photo._id}`} sx={{ gap: 2 }}>
              <Box
                component="img"
                src={`/images/${encodeURIComponent(photo.file_name)}`}
                alt=""
                loading="lazy"
                sx={{ width: 72, height: 54, borderRadius: 1, objectFit: "cover" }}
              />
              <ListItemText primary={comment} primaryTypographyProps={{ sx: { overflowWrap: "anywhere" } }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
