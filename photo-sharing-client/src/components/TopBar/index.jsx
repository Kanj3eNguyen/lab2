import React, { useEffect, useState } from "react";
import { AppBar, Checkbox, FormControlLabel, Toolbar, Typography } from "@mui/material";
import { useLocation, useMatch, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function TopBar({ advancedFeatures, setAdvancedFeatures }) {
  const location = useLocation();
  const navigate = useNavigate();
  const photoRoute = useMatch("/photos/:userId/:photoId");
  const [, page, userId] = location.pathname.split("/");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    if (!userId) {
      setUserName("");
      return;
    }

    let active = true;
    setUserName("");
    fetchModel(`/user/${encodeURIComponent(userId)}`)
      .then((user) => {
        if (active) setUserName(`${user.first_name} ${user.last_name}`);
      })
      .catch(() => {
        if (active) setUserName("");
      });
    return () => { active = false; };
  }, [userId]);

  let title = "Users";
  if (page === "users" && userId) title = userName || "User details";
  if (page === "photos" && userId) title = userName ? `Photos of ${userName}` : "Photos";
  if (page === "comments" && userId) title = userName ? `Comments by ${userName}` : "Comments";

  function changeAdvancedFeatures(_event, enabled) {
    setAdvancedFeatures(enabled);
    if (!enabled && photoRoute) {
      navigate(`/photos/${encodeURIComponent(photoRoute.params.userId)}`, { replace: true });
    }
  }

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar className="topbar-toolbar">
        <Typography variant="h6" className="topbar-brand">Nguyễn Lê Đăng Quang</Typography>
        <FormControlLabel
          className="topbar-advanced"
          control={<Checkbox checked={advancedFeatures || Boolean(photoRoute)} onChange={changeAdvancedFeatures} />}
          label="Enable Advanced Features"
        />
        <Typography variant="body1" className="topbar-context">{title}</Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
