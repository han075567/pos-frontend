import React, { useState, useEffect } from 'react';
import { getLoyaltySettings, updateLoyaltySettings } from '../services/api';
import CustomAlert from '../components/CustomAlert';

const LoyaltySettingsPage = () => {
    const [settings, setSettings] = useState({ isEnabled: true, pointsPerKs: 1, pointsRedeemValue: 0.1, minPointsRedeem: 100 });
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });
    const showAlert = (message, type = 'success') => setAlert({ show: true, message, type });

    useEffect(() => { loadSettings(); }, []);

    const loadSettings = async () => {
        try {
            const { data } = await getLoyaltySettings();
            setSettings(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateLoyaltySettings(settings);
            showAlert('Settings saved successfully', 'success');
        } catch (err) {
            showAlert('Error saving settings', 'error');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Loyalty Program Settings</h1>
            <div className="bg-white rounded-xl shadow p-6 max-w-md">
                <form onSubmit={handleSubmit}>
                    <div className="mb-6 flex items-center justify-between">
                        <label className="text-sm font-medium">Enable Loyalty Program</label>
                        <button
                            type="button"
                            onClick={() => setSettings({ ...settings, isEnabled: !settings.isEnabled })}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.isEnabled ? 'bg-green-600' : 'bg-gray-300'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.isEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Points earned per 1,000 Ks spent</label>
                        <input
                            type="number"
                            className="w-full p-2 border rounded"
                            value={settings.pointsPerKs}
                            onChange={e => setSettings({ ...settings, pointsPerKs: Number(e.target.value) })}
                            min="0"
                            step="1"
                            disabled={!settings.isEnabled}
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">1 point = ? Ks (discount)</label>
                        <input
                            type="number"
                            step="0.01"
                            className="w-full p-2 border rounded"
                            value={settings.pointsRedeemValue}
                            onChange={e => setSettings({ ...settings, pointsRedeemValue: Number(e.target.value) })}
                            min="0"
                            disabled={!settings.isEnabled}
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Minimum points to redeem</label>
                        <input
                            type="number"
                            className="w-full p-2 border rounded"
                            value={settings.minPointsRedeem}
                            onChange={e => setSettings({ ...settings, minPointsRedeem: Number(e.target.value) })}
                            min="0"
                            disabled={!settings.isEnabled}
                        />
                    </div>

                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save Settings</button>
                </form>
            </div>
            {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'success' })} />}
        </div>
    );
};

export default LoyaltySettingsPage;