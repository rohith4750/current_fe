import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  IconButton,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  Language as LanguageIcon,
  Save as SaveIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Translate as TranslateIcon,
  VolumeUp as VolumeIcon,
} from "@mui/icons-material";
import { useAuth } from "../../store/auth-context";

import "./settings.css";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface SettingsData {
  account: {
    email: string;
    phone: string;
    language: string;
    timezone: string;
  };
  security: {
    twoFactorEnabled: boolean;
    sessionTimeout: number;
    passwordExpiryDays: number;
    loginNotifications: boolean;
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    marketing: boolean;
    updates: boolean;
    security: boolean;
  };
  appearance: {
    theme: "light" | "dark" | "auto";
    primaryColor: string;
    fontSize: number;
    compactMode: boolean;
  };
  privacy: {
    profileVisibility: "public" | "private" | "friends";
    activityStatus: boolean;
    dataSharing: boolean;
    analytics: boolean;
  };
}

const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Settings data
  const [settings, setSettings] = useState<SettingsData>({
    account: {
      email: user?.email || "",
      phone: user?.phone || "",
      language: "en",
      timezone: "UTC",
    },
    security: {
      twoFactorEnabled: false,
      sessionTimeout: 30,
      passwordExpiryDays: 90,
      loginNotifications: true,
    },
    notifications: {
      email: true,
      push: true,
      sms: false,
      marketing: false,
      updates: true,
      security: true,
    },
    appearance: {
      theme: "light",
      primaryColor: "#1976d2",
      fontSize: 14,
      compactMode: false,
    },
    privacy: {
      profileVisibility: "private",
      activityStatus: true,
      dataSharing: false,
      analytics: true,
    },
  });

  // Dialogs
  const [deleteAccountDialogOpen, setDeleteAccountDialogOpen] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [user]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      if (user) {
        // Use user data from auth context instead of making API call
        setSettings((prev) => ({
          ...prev,
          account: {
            ...prev.account,
            email: user.email || "",
            phone: user.phone || "",
          },
        }));
      }
    } catch (err) {
      setError("Failed to load settings");
      console.error("Error loading settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSettingChange = (
    category: keyof SettingsData,
    setting: string,
    value: any
  ) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value,
      },
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setError(null);

      // For now, just show success message since we're not saving to backend
      setSuccess("Settings updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Failed to update settings");
      console.error("Error updating settings:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setSaving(true);
      setError(null);

      // For now, just show a message since we're not implementing account deletion
      setError("Account deletion is not implemented yet");
      setDeleteAccountDialogOpen(false);
    } catch (err) {
      setError("Failed to delete account");
      console.error("Error deleting account:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="settings tabs"
        >
          <Tab label="Account" icon={<SecurityIcon />} iconPosition="start" />
          <Tab label="Security" icon={<SecurityIcon />} iconPosition="start" />
          <Tab
            label="Notifications"
            icon={<NotificationsIcon />}
            iconPosition="start"
          />
          <Tab label="Appearance" icon={<PaletteIcon />} iconPosition="start" />
          <Tab label="Privacy" icon={<SecurityIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* Account Settings */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Account Information
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      value={settings.account.email}
                      disabled
                      InputProps={{
                        startAdornment: (
                          <EmailIcon sx={{ mr: 1, color: "text.secondary" }} />
                        ),
                      }}
                      helperText="Email cannot be changed"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone"
                      value={settings.account.phone}
                      onChange={(e) =>
                        handleSettingChange("account", "phone", e.target.value)
                      }
                      InputProps={{
                        startAdornment: (
                          <PhoneIcon sx={{ mr: 1, color: "text.secondary" }} />
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Language</InputLabel>
                      <Select
                        value={settings.account.language}
                        label="Language"
                        onChange={(e) =>
                          handleSettingChange(
                            "account",
                            "language",
                            e.target.value
                          )
                        }
                        startAdornment={
                          <TranslateIcon
                            sx={{ mr: 1, color: "text.secondary" }}
                          />
                        }
                      >
                        <MenuItem value="en">English</MenuItem>
                        <MenuItem value="es">Spanish</MenuItem>
                        <MenuItem value="fr">French</MenuItem>
                        <MenuItem value="de">German</MenuItem>
                        <MenuItem value="zh">Chinese</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Timezone</InputLabel>
                      <Select
                        value={settings.account.timezone}
                        label="Timezone"
                        onChange={(e) =>
                          handleSettingChange(
                            "account",
                            "timezone",
                            e.target.value
                          )
                        }
                      >
                        <MenuItem value="UTC">UTC</MenuItem>
                        <MenuItem value="EST">Eastern Time</MenuItem>
                        <MenuItem value="PST">Pacific Time</MenuItem>
                        <MenuItem value="GMT">GMT</MenuItem>
                        <MenuItem value="CET">Central European Time</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <List>
                  <ListItem>
                    <ListItemIcon>
                      <WarningIcon color="error" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Delete Account"
                      secondary="This action cannot be undone"
                    />
                    <ListItemSecondaryAction>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={() => setDeleteAccountDialogOpen(true)}
                      >
                        Delete
                      </Button>
                    </ListItemSecondaryAction>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Security Settings */}
      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Security Preferences
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.security.twoFactorEnabled}
                          onChange={(e) =>
                            handleSettingChange(
                              "security",
                              "twoFactorEnabled",
                              e.target.checked
                            )
                          }
                        />
                      }
                      label="Enable Two-Factor Authentication"
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ ml: 4 }}
                    >
                      Add an extra layer of security to your account
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography gutterBottom>
                      Session Timeout (minutes)
                    </Typography>
                    <Slider
                      value={settings.security.sessionTimeout}
                      onChange={(e, value) =>
                        handleSettingChange("security", "sessionTimeout", value)
                      }
                      min={15}
                      max={120}
                      step={15}
                      marks
                      valueLabelDisplay="auto"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography gutterBottom>Password Expiry (days)</Typography>
                    <Slider
                      value={settings.security.passwordExpiryDays}
                      onChange={(e, value) =>
                        handleSettingChange(
                          "security",
                          "passwordExpiryDays",
                          value
                        )
                      }
                      min={30}
                      max={365}
                      step={30}
                      marks
                      valueLabelDisplay="auto"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.security.loginNotifications}
                          onChange={(e) =>
                            handleSettingChange(
                              "security",
                              "loginNotifications",
                              e.target.checked
                            )
                          }
                        />
                      }
                      label="Login Notifications"
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ ml: 4 }}
                    >
                      Get notified of new login attempts
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Security Status
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <List>
                  <ListItem>
                    <ListItemIcon>
                      {settings.security.twoFactorEnabled ? (
                        <CheckCircleIcon color="success" />
                      ) : (
                        <WarningIcon color="warning" />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary="Two-Factor Auth"
                      secondary={
                        settings.security.twoFactorEnabled
                          ? "Enabled"
                          : "Disabled"
                      }
                    />
                  </ListItem>

                  <ListItem>
                    <ListItemIcon>
                      <InfoIcon color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Session Timeout"
                      secondary={`${settings.security.sessionTimeout} minutes`}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Notification Settings */}
      <TabPanel value={tabValue} index={2}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Notification Preferences
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications.email}
                      onChange={(e) =>
                        handleSettingChange(
                          "notifications",
                          "email",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Email Notifications"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications.push}
                      onChange={(e) =>
                        handleSettingChange(
                          "notifications",
                          "push",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Push Notifications"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications.sms}
                      onChange={(e) =>
                        handleSettingChange(
                          "notifications",
                          "sms",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="SMS Notifications"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications.marketing}
                      onChange={(e) =>
                        handleSettingChange(
                          "notifications",
                          "marketing",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Marketing Emails"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications.updates}
                      onChange={(e) =>
                        handleSettingChange(
                          "notifications",
                          "updates",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="System Updates"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications.security}
                      onChange={(e) =>
                        handleSettingChange(
                          "notifications",
                          "security",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Security Alerts"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Appearance Settings */}
      <TabPanel value={tabValue} index={3}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Visual Preferences
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Theme</InputLabel>
                      <Select
                        value={settings.appearance.theme}
                        label="Theme"
                        onChange={(e) =>
                          handleSettingChange(
                            "appearance",
                            "theme",
                            e.target.value
                          )
                        }
                        startAdornment={
                          settings.appearance.theme === "dark" ? (
                            <DarkModeIcon />
                          ) : (
                            <LightModeIcon />
                          )
                        }
                      >
                        <MenuItem value="light">Light</MenuItem>
                        <MenuItem value="dark">Dark</MenuItem>
                        <MenuItem value="auto">Auto</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography gutterBottom>
                      Font Size: {settings.appearance.fontSize}px
                    </Typography>
                    <Slider
                      value={settings.appearance.fontSize}
                      onChange={(e, value) =>
                        handleSettingChange("appearance", "fontSize", value)
                      }
                      min={12}
                      max={20}
                      step={1}
                      marks
                      valueLabelDisplay="auto"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.appearance.compactMode}
                          onChange={(e) =>
                            handleSettingChange(
                              "appearance",
                              "compactMode",
                              e.target.checked
                            )
                          }
                        />
                      }
                      label="Compact Mode"
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ ml: 4 }}
                    >
                      Reduce spacing for a more compact layout
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Preview
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Paper
                  sx={{
                    p: 2,
                    backgroundColor:
                      settings.appearance.theme === "dark"
                        ? "grey.800"
                        : "grey.100",
                    color:
                      settings.appearance.theme === "dark"
                        ? "white"
                        : "text.primary",
                    fontSize: settings.appearance.fontSize,
                  }}
                >
                  <Typography variant="body2">
                    This is how your content will look with the current
                    settings.
                  </Typography>
                </Paper>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Privacy Settings */}
      <TabPanel value={tabValue} index={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Privacy & Data
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Profile Visibility</InputLabel>
                  <Select
                    value={settings.privacy.profileVisibility}
                    label="Profile Visibility"
                    onChange={(e) =>
                      handleSettingChange(
                        "privacy",
                        "profileVisibility",
                        e.target.value
                      )
                    }
                  >
                    <MenuItem value="public">Public</MenuItem>
                    <MenuItem value="private">Private</MenuItem>
                    <MenuItem value="friends">Friends Only</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.privacy.activityStatus}
                      onChange={(e) =>
                        handleSettingChange(
                          "privacy",
                          "activityStatus",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Show Activity Status"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.privacy.dataSharing}
                      onChange={(e) =>
                        handleSettingChange(
                          "privacy",
                          "dataSharing",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Allow Data Sharing"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.privacy.analytics}
                      onChange={(e) =>
                        handleSettingChange(
                          "privacy",
                          "analytics",
                          e.target.checked
                        )
                      }
                    />
                  }
                  label="Analytics & Insights"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Save Button */}
      <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button
          variant="outlined"
          onClick={() => fetchSettings()}
          disabled={saving}
        >
          Reset
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSaveSettings}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save All Settings"}
        </Button>
      </Box>

      {/* Delete Account Dialog */}
      <Dialog
        open={deleteAccountDialogOpen}
        onClose={() => setDeleteAccountDialogOpen(false)}
      >
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone. All your data will be permanently
            deleted.
          </Alert>
          <Typography>
            Are you sure you want to delete your account? This will remove all
            your data, settings, and account information permanently.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteAccountDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAccount}
            color="error"
            variant="contained"
            disabled={saving}
          >
            {saving ? "Deleting..." : "Delete Account"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SettingsPage;
