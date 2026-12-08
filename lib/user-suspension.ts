type SuspensionData = {
  banned: boolean | null;
  banExpires: Date | string | null;
};

export function isUserSuspended(user: SuspensionData): boolean {
  return (
    user.banned === true &&
    (
      user.banExpires === null ||
      new Date(user.banExpires).getTime() > Date.now()
    )
  );
}

export function activeUserFilter() {
  return {
    OR: [
      { banned: false },
      { banned: null },
      {
        banned: true,
        banExpires: {
          lte: new Date(),
        },
      },
    ],
  };
}