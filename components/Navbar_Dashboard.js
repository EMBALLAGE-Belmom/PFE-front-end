
import { Navbar, NavbarBrand, NavbarCollapse, NavbarLink, NavbarToggle } from "flowbite-react";
import Link from "next/link";
import {Button} from "flowbite-react";
import "@/components/Navbar_Dashboard.css"
export default function Navbar_Dashboard(props) {
  return (
    <Navbar fluid rounded>
      <NavbarBrand as={Link} href={props.link}>
        <span className="self-center whitespace-nowrap text-xl font-semibold dark:text-white">
            Atlantic Diffusion
        </span>
      </NavbarBrand>
      <NavbarToggle />
      <NavbarCollapse className="navbar-collapse">
        <NavbarLink href="/dashboard" active>
          Dashboard
        </NavbarLink>
        <NavbarLink as={Link} href="/fabrications">
          Fabrications
        </NavbarLink>
        <NavbarLink href="/stocks">Stocks</NavbarLink>
        <NavbarLink href="#">Commandes D&apos;achats</NavbarLink>
        <NavbarLink href="#">Commandes de ventes  </NavbarLink>
       <NavbarLink onClick={props.logout}><Button color="red" pill>Logout</Button></NavbarLink>

      </NavbarCollapse>
    </Navbar>
  );
}
