'use client';
import { Button } from 'flowbite-react';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow } from "flowbite-react";

export default function ClientTable({ clients }) {
  return (
    <Table hoverable>
      <TableHead>
        <TableHeadCell>Société</TableHeadCell>
        <TableHeadCell>Email</TableHeadCell>
        <TableHeadCell>Téléphone</TableHeadCell>
        <TableHeadCell>Actions</TableHeadCell>
      </TableHead>
      <TableBody className="divide-y">
        {clients.map((client) => (
          <TableRow key={client.id} className="bg-white">
            <TableCell>{client.société}</TableCell>
            <TableCell>{client.email}</TableCell>
            <TableCell>{client.telephone}</TableCell>
            <TableCell>
              <Link href={`/Clients/${client.id}`}>
                <Button size="xs" color="gray" className="mr-2">
                  Détails
                </Button>
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}