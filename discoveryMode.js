const knownTracks = new Set();


async function buildTrackDatabase() {
  console.log("Building Database..");

  try {
    let likedTracks = await Spicetify.Platform.LibraryAPI.getTracks({
      limit: 10000
    });

    likedTracks.items.forEach(item => {
      let uri = item.uri || (item.track && item.track.uri);

      if (uri) {
        knownTracks.add(uri);
      }
    });

    console.log(`Added ${likedTracks.items.length} liked Tracks.`);
  } catch (e) {
    console.error("Error fetching liked Tracks:", e);
  }

  console.log(`Full Database built. Size: ${knownTracks.size}`);
}


async function main() {
  if (
    !Spicetify.Player ||
    !Spicetify.Platform ||
    !Spicetify.Playbar  ||
    !Spicetify.Platform.LibraryAPI
    ) {
    console.log("Waiting for Spicetify APIs...");
    setTimeout(main, 1000);
    return;
  }

  const checkCurrentTrack = () => {
    if (!discoveryButton.active) {
      return;
    }

    const currentTrack = Spicetify.Player.data?.item

    if (!currentTrack) {
      return;
    }

    if (knownTracks.has(currentTrack.uri)) {
      console.log(`Discovery Mode: Skipping known track: ${currentTrack.metadata.title}`);
      Spicetify.Player.next();
      Spicetify.showNotification(`Skipped: ${currentTrack.metadata?.title}`);
    }
  };

  const discoveryButton = new Spicetify.Playbar.Button(
    "Discovery Mode",
    "library",
    (self) => {
      self.active = !self.active;

      if (self.active) {
        checkCurrentTrack();
      }
    }
  );


  buildTrackDatabase();

  Spicetify.Player.addEventListener("songchange", checkCurrentTrack);
}


(async () => {
  await main();
})();
