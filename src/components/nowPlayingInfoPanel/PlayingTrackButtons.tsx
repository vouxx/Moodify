"use client";

import Like from '@/components/button/Like';
import ShareButton from '@/components/button/Share';
import { usePlayer } from '@/lib/playerContext';

export default function PlayingTrackButtons() {
  const { currentTrack } = usePlayer();
  const shareUrl = currentTrack?.external_urls?.spotify;

  return (
    <div className='flex flex-row flex-wrap justify-center items-center'>
      <Like />
      {shareUrl && <ShareButton url={shareUrl} title={currentTrack?.name ?? ""} size={16} />}
    </div>
  )
}
