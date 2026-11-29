import './App.css';

import React, { useState } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";

const App = () => {
  const [advancedFeatures, setAdvancedFeatures] = useState(false);

  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TopBar advancedFeatures={advancedFeatures} setAdvancedFeatures={setAdvancedFeatures} />
          </Grid>
          <div className="main-topbar-buffer" />
          <Grid item xs={12} sm={3}>
            <Paper className="main-grid-item">
              <UserList />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                <Route path="/" element={<Typography>Select a user to view their profile and photos.</Typography>} />
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route path="/photos/:userId/:photoId?" element={<UserPhotos advancedFeatures={advancedFeatures} />} />
                <Route path="/comments/:userId" element={<UserComments />} />
                <Route path="/users" element={<UserList />} />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
};

export default App;
