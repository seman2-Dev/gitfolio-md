interface AnimatedGitHubLogoProps {
  size?: number;
  className?: string;
  duration?: number;
  label?: string;
}

export default function AnimatedGitHubLogo({
  size = 48,
  className = "",
  duration = 8,
  label = "Animated GitHub Logo",
}: AnimatedGitHubLogoProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`
        inline-block shrink-0
        bg-white
        [mask-image:url('/github-mark.svg')]
        [mask-repeat:no-repeat]
        [mask-position:center]
        [mask-size:contain]
        [-webkit-mask-image:url('/github-mark.svg')]
        [-webkit-mask-repeat:no-repeat]
        [-webkit-mask-position:center]
        [-webkit-mask-size:contain]
        animate-github-color
        ${className}
      `}
      style={{
        width: size,
        height: size,
        animationDuration: `${duration}s`,
      }}
    />
  );
}