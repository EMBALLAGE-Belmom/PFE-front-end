import {
  Navbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarLink,
  NavbarToggle,
} from "flowbite-react";
import Link from "next/link";

export default function Component(props) {
  return (
    <Navbar fluid rounded>
      <NavbarBrand as={Link} href={props.link}>
        <span className="self-center whitespace-nowrap text-xl font-semibold dark:text-white">
          Atlantic Diffusion
        </span>
      </NavbarBrand>
      <NavbarToggle />
      <NavbarCollapse>
        <NavbarLink href="#" active>
          Accueil
        </NavbarLink>
        <NavbarLink as={Link} href="#">
          Qui Sommes-Nous
        </NavbarLink>
        <NavbarLink href="#">Nos Services</NavbarLink>
        <NavbarLink href="#">Contactez-Nous</NavbarLink>
      </NavbarCollapse>
    </Navbar>
  );
}
