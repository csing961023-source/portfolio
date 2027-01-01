import mothersDay from './assets/screen5/intro-mothersday.jpg';
import envelope from './assets/screen5/mothers-day-envelope.png';
import toMom from './assets/screen5/to-mom.svg';
import smartDrive from './assets/screen5/intro-cgw.jpg';
import lightTrail from './assets/screen5/light-trail.svg';
import './CampaignSheets.css';
import { useState } from 'react';
import motherPreview from './assets/project-previews/mother-1280.webp';
import drivePreview from './assets/project-previews/smart-drive-1280.webp';

export const invitation = { src: envelope };
const sizes = '(max-width: 860px) 96vw, 57.6vw';
export const driveSheet = {
    src: smartDrive, sizes, srcSet: `${drivePreview} 1280w, ${smartDrive} 1600w`,
};

export function SmartDriveSheet() {
    return (
        <div className="campaign-sheet campaign-sheet--drive">
            <img className="campaign-sheet__work" {...driveSheet} fetchPriority="high" draggable={false}
                alt="一嗨租车智驾出行，站内运营物料、领券活动与智驾功能介绍 H5" />
            <div className="campaign-sheet__drive-end">
                <div>
                    <p>所至皆嗨</p>
                    <span lang="en">Electric Mobility</span>
                </div>
                <img src={lightTrail} alt="" draggable={false} />
            </div>
        </div>
    );
}

export function MothersDaySheet() {
    // The clipped seal at the foot must reuse the selected board, otherwise
    // its SVG image would also download the 1600px original on small screens.
    const [board, setBoard] = useState();
    return (
        <div className="campaign-sheet campaign-sheet--letter">
            <header className="letter-opening">
                <h3 lang="en"><img src={toMom} alt="To:Mom" draggable={false} /></h3>
                <p>这个母亲节<span>陪你出发</span></p>
                <div className="letter-opening__invitation">
                    <img {...invitation} alt="母亲节邀请函，满 3 天可用 95 折优惠" fetchPriority="high" draggable={false} />
                </div>
            </header>
            <div className="letter-credits">
                <span>一嗨租车 · 母亲节</span>
                <span>App ／ 微信 ／ 支付宝 ／ 小红书</span>
                <span>11 个尺寸 · 10 个投放位</span>
            </div>
            <img className="campaign-sheet__work" src={mothersDay} width="1600" height="7378" draggable={false}
                sizes={sizes} srcSet={`${motherPreview} 1280w, ${mothersDay} 1600w`} fetchPriority="low"
                onLoad={event => setBoard(event.currentTarget.currentSrc)}
                alt="一嗨租车母亲节，母女合影与站内投放延展" />
            <div className="campaign-sheet__letter-end">
                <p lang="en">To <i>Mom</i></p>
                <p>妈，周末我来接你。</p>
                {/* Isolate the botanical seal on the original envelope in source pixels. */}
                <svg viewBox="0 0 164 140" aria-hidden="true" focusable="false">
                    <defs>
                        <clipPath id="mothers-day-seal">
                            <path d="M3 70C5 39 36 3 74 2Q105 1 133 16C151 24 162 50 161 70C159 99 127 137 89 137Q56 137 24 118C8 108 1 90 3 70Z" />
                        </clipPath>
                    </defs>
                    <image href={board} x="-488" y="-6951" width="1600" height="7378"
                        clipPath="url(#mothers-day-seal)" />
                </svg>
            </div>
        </div>
    );
}
