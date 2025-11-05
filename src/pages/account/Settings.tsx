
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SettingsData {
  darkMode: boolean;
  onlineStatus: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  lastSeenVisible: boolean;
}

const Settings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<SettingsData>({
    darkMode: false,
    onlineStatus: true,
    emailNotifications: true,
    pushNotifications: false,
    lastSeenVisible: true
  });

  useEffect(() => {
    if (user) {
      loadSettings();
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      // Load settings from user metadata
      const userSettings = user?.user_metadata?.settings || {};
      
      // Load privacy settings from profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('last_seen_visible')
        .eq('id', user?.id)
        .single();

      setSettings({
        darkMode: userSettings.darkMode || false,
        onlineStatus: userSettings.onlineStatus !== false,
        emailNotifications: userSettings.emailNotifications !== false,
        pushNotifications: userSettings.pushNotifications || false,
        lastSeenVisible: profileData?.last_seen_visible !== false
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSettingChange = (setting: keyof SettingsData, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setIsLoading(true);

      // Save user preferences to auth metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          settings: {
            darkMode: settings.darkMode,
            onlineStatus: settings.onlineStatus,
            emailNotifications: settings.emailNotifications,
            pushNotifications: settings.pushNotifications
          }
        }
      });

      if (authError) throw authError;

      // Save privacy settings to profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          last_seen_visible: settings.lastSeenVisible
        })
        .eq('id', user?.id);

      if (profileError) throw profileError;

      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });

      // Apply dark mode immediately
      if (settings.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast({
        title: "Error saving settings",
        description: error.message || "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-slide-up max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          🛠️ Settings
        </h1>
        <p className="text-lg text-slate-600">
          Customize your experience and notification preferences.
        </p>
      </div>

      <div className="space-y-6">
        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="dark-mode" className="text-base">🌓 Dark Mode</Label>
                <p className="text-sm text-slate-600">Toggle light/dark themes</p>
              </div>
              <Switch
                id="dark-mode"
                checked={settings.darkMode}
                onCheckedChange={(checked) => handleSettingChange('darkMode', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Privacy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="online-status" className="text-base">🟢 Online Status</Label>
                <p className="text-sm text-slate-600">Show when you're active</p>
              </div>
              <Switch
                id="online-status"
                checked={settings.onlineStatus}
                onCheckedChange={(checked) => handleSettingChange('onlineStatus', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="last-seen-visible" className="text-base">👁️ Last Seen Visibility</Label>
                <p className="text-sm text-slate-600">Allow others to see when you were last active</p>
              </div>
              <Switch
                id="last-seen-visible"
                checked={settings.lastSeenVisible}
                onCheckedChange={(checked) => handleSettingChange('lastSeenVisible', checked)}
              />
            </div>

            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-sm text-slate-600">
                🔒 <strong>Privacy Note:</strong> When "Last Seen Visibility" is turned off, others will only see you as "Offline" even when you're online. Your online status and last seen time will be hidden.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-notifications" className="text-base">📧 Email Notifications</Label>
                <p className="text-sm text-slate-600">Receive updates via email</p>
              </div>
              <Switch
                id="email-notifications"
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="push-notifications" className="text-base">🔔 Push Notifications</Label>
                <p className="text-sm text-slate-600">Get instant notifications in your browser</p>
              </div>
              <Switch
                id="push-notifications"
                checked={settings.pushNotifications}
                onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
              />
            </div>

            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-sm text-slate-600">
                🔔 <strong>Notifications:</strong> Choose how you'd like to hear from us. You can always update these preferences later.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button 
          onClick={handleSaveSettings} 
          disabled={isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
};

export default Settings;
