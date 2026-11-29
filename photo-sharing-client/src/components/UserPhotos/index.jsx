import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, CircularProgress, Divider, Stack, Typography } from "@mui/material";
import { Link, Navigate, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserPhotos({ advancedFeatures }) {
  const { userId, photoId } = useParams();
  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const id = encodeURIComponent(userId);
    const options = { signal: controller.signal };
    setUser(null);
    setError("");

    Promise.all([
      fetchModel(`/user/${id}`, options),
      fetchModel(`/photosOfUser/${id}`, options),
    ])
      .then(([userData, photoData]) => {
        if (controller.signal.aborted) return;
        setUser(userData);
        setPhotos(photoData);
      })
      .catch((reason) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [userId]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (user?._id !== userId.toLowerCase()) return <CircularProgress aria-label="Loading photos" />;

  const galleryPath = `/photos/${encodeURIComponent(user._id)}`;
  const photoPath = (photo) => `${galleryPath}/${encodeURIComponent(photo._id)}`;
  const photoIndex = photoId ? photos.findIndex((photo) => photo._id === photoId.toLowerCase()) : -1;

  if (photoId && photoIndex === -1) {
    return <Alert severity="error">Photo not found. <Link to={galleryPath}>View this user's photos</Link></Alert>;
  }
  if (advancedFeatures && !photoId && photos.length > 0) {
    return <Navigate to={photoPath(photos[0])} replace />;
  }

  const currentPhoto = photos[photoIndex];
  const previousPhoto = photos[photoIndex - 1];
  const nextPhoto = photos[photoIndex + 1];

  return (
    <Box className="photos-view">
      <Typography variant="h4" component="h1" gutterBottom>
        Photos of {user.first_name} {user.last_name}
      </Typography>
      {photos.length === 0 && <Typography>This user has no photos yet.</Typography>}

      {currentPhoto && (
        <Stack component="nav" aria-label="Photo navigation" direction="row" alignItems="center" spacing={1}>
          {previousPhoto ? (
            <Button component={Link} to={photoPath(previousPhoto)}>Previous</Button>
          ) : <Button disabled>Previous</Button>}
          <Typography variant="body2" aria-live="polite">
            Photo {photoIndex + 1} of {photos.length}
          </Typography>
          {nextPhoto ? (
            <Button component={Link} to={photoPath(nextPhoto)}>Next</Button>
          ) : <Button disabled>Next</Button>}
        </Stack>
      )}

      {(currentPhoto ? [currentPhoto] : photos).map((photo) => (
        <Card className="photo-card" variant="outlined" key={photo._id}>
          <img
            className="photo-image"
            src={`/images/${encodeURIComponent(photo.file_name)}`}
            alt={`Uploaded by ${user.first_name} ${user.last_name}`}
          />
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Uploaded {new Date(photo.date_time).toLocaleString()}
            </Typography>
            <Divider className="photo-divider" />
            <Typography variant="h6">Comments</Typography>
            {(photo.comments || []).length === 0 && <Typography>No comments yet.</Typography>}

            {(photo.comments || []).map((comment) => (
              <Box className="photo-comment" key={comment._id}>
                <Typography variant="body2">
                  {comment.user ? (
                    <Link className="comment-author" to={`/users/${comment.user._id}`}>
                      {comment.user.first_name} {comment.user.last_name}
                    </Link>
                  ) : "Unknown user"}
                  <span className="comment-date">
                    {new Date(comment.date_time).toLocaleString()}
                  </span>
                </Typography>
                <Typography variant="body2" className="comment-text">
                  {comment.comment}
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserPhotos;
