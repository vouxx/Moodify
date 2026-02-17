"use client";

import PlayingAlbumCover from '@/components/nowPlayingInfoPanel/PlayingAlbumCover';
import PlayingTrackInfo from '@/components/nowPlayingInfoPanel/PlayingTrackInfo';
import PlayingTrackButtons from '@/components/nowPlayingInfoPanel/PlayingTrackButtons';
import NowPlayingTrackBar from '@/components/nowPlayingTrackPanel/NowPlayingTrackBar';
import NowPlayingControl from '@/components/nowPlayingTrackPanel/NowPlayingControl';
import PlaybackVolume from '@/components/playbackControlPanel/PlaybackVolume';
import PlaybackScreenControl from '@/components/playbackControlPanel/PlaybackScreenControl';
import PlaybackControl from '@/components/playbackControlPanel/PlaybackControl';

export default function Player() {
  return (
    <div className='w-full h-20 md:h-24 box-border text-white z-10 flex flex-row flex-nowrap justify-between items-center px-2 md:px-4 border-t border-[#1f1f1f]'>
      {/* 트랙 정보 - 모바일에서 축소 */}
      <div className='min-w-0 flex-shrink-0 w-[140px] sm:w-[200px] md:min-w-[230px] md:max-w-[528px]'>
        <div className='flex flex-row items-center'>
          <PlayingAlbumCover />
          <PlayingTrackInfo />
          <div className="hidden sm:block">
            <PlayingTrackButtons />
          </div>
        </div>
      </div>

      {/* 재생 컨트롤 - 모바일에서 간소화 */}
      <div className='flex-1 min-w-0 max-w-[704px] mx-2 md:mx-4'>
        <NowPlayingTrackBar />
        <NowPlayingControl />
      </div>

      {/* 볼륨/추가 컨트롤 - 모바일에서 숨김 */}
      <div className='hidden md:flex min-w-[200px] flex-row flex-wrap justify-end items-center'>
        <PlaybackControl />
        <PlaybackVolume />
        <PlaybackScreenControl />
      </div>

    </div>
  )
}
