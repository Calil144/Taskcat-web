type UserAvatarProps = {
  username: string;
  className?: string;
};

export default function UserAvatar({ username, className = "" }: UserAvatarProps) {
  const initial = username.trim().charAt(0).toLocaleUpperCase() || "?";
  return <span className={`user-avatar ${className}`.trim()} aria-label={`Avatar de ${username}`}>
    <span aria-hidden="true">{initial}</span>
  </span>;
}
