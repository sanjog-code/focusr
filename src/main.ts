import './styles/main.css';
import { AudioMaster, soundClick, soundComplete, soundWaterDrop, playTone, playLoudWakeupAlarm } from './audio/AudioMaster';
import { BinauralEngine } from './audio/BinauralEngine';
import { TimerHeartbeat } from './engine/TimerHeartbeat';
import { PacingPartner } from './engine/PacingPartner';
import { LiveWallpaperManager } from './engine/LiveWallpaperManager';
import { LocalDataManager } from './storage/LocalDataManager';
import { FocusrMediaDB } from './storage/FocusrMediaDB';
import { ZenMode } from './ui/ZenMode';
import { Modals } from './ui/Modals';
import { CURATED_THEMES } from './data/themes';

let threePromise: Promise<any> | null = null;
function loadThreeJS(): Promise<any> {
    if ((window as any).THREE) return Promise.resolve((window as any).THREE);
    if (!threePromise) {
        threePromise = import('three').then((THREE) => {
            (window as any).THREE = THREE;
            return THREE;
        });
    }
    return threePromise;
}

if (typeof window !== 'undefined') {
    (window as any).CURATED_THEMES = CURATED_THEMES;
    (window as any).loadThreeJS = loadThreeJS;
    (window as any).AudioMaster = AudioMaster;
    (window as any).BinauralEngine = BinauralEngine;
    (window as any).TimerHeartbeat = TimerHeartbeat;
    (window as any).PacingPartner = PacingPartner;
    (window as any).GhostPredictionModel = PacingPartner;
    (window as any).LiveWallpaperManager = LiveWallpaperManager;
    (window as any).LocalDataManager = LocalDataManager;
    (window as any).FocusrMediaDB = FocusrMediaDB;
    (window as any).ZenMode = ZenMode;
    (window as any).Modals = Modals;
    (window as any).soundClick = soundClick;
    (window as any).soundComplete = soundComplete;
    (window as any).soundWaterDrop = soundWaterDrop;
    (window as any).playTone = playTone;
    (window as any).playLoudWakeupAlarm = playLoudWakeupAlarm;
}

document.addEventListener('DOMContentLoaded', () => {
    LiveWallpaperManager.init();
    ZenMode.init();
    Modals.init();
    BinauralEngine.init();
});
