import React, { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Divider, Stack, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setUser(null);
    fetchModel(`/user/${encodeURIComponent(userId)}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setUser(data);
      })
      .catch((reason) => {
        if (!controller.signal.aborted) setError(reason.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [userId]);

  if (loading) return <CircularProgress aria-label="Loading profile" />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!user) return <Alert severity="info">User not found.</Alert>;

  return (
    <Box className="user-detail">
      <Typography variant="overline" color="primary">PROFILE</Typography>
      <Typography variant="h4" component="h1" gutterBottom>{user.first_name} {user.last_name}</Typography>
      <Typography color="text.secondary" className="user-detail-location">{user.location}</Typography>
      <Divider className="user-detail-divider" />
      <Stack spacing={2}>
        <Box><Typography variant="subtitle2" color="text.secondary">Occupation</Typography><Typography>{user.occupation}</Typography></Box>
        <Box><Typography variant="subtitle2" color="text.secondary">About</Typography><Typography>{user.description}</Typography></Box>
      </Stack>
      <Button className="user-detail-button" variant="contained" component={Link} to={`/photos/${user._id}`}>
        View photos
      </Button>
    </Box>
  );
}

export default UserDetail;
