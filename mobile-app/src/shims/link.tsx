// The website's <Link> in the app: a normal anchor. The app's click handler turns it into app navigation.
export default function Link({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={href} {...rest}>{children}</a>;
}
