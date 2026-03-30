export const getOwnerId = (user) => {
  if (!user) return null;
  return user.ownerId || user._id || null;
};

export const buildOwnerFilter = (user, extraFilter = {}) => {
  const ownerId = getOwnerId(user);
  return ownerId ? { ...extraFilter, ownerId } : { ...extraFilter };
};
