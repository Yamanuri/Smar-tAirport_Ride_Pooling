import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Cab } from "./Cab";
import { Booking } from "./Booking";

export enum StopType {
    PICKUP = "PICKUP",
    DROP = "DROP"
}

@Entity()
export class Route {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(() => Cab)
    @JoinColumn({ name: "cab_id" })
    cab: Cab;

    @Column()
    cab_id: string;

    @ManyToOne(() => Booking)
    @JoinColumn({ name: "booking_id" })
    booking: Booking;

    @Column()
    booking_id: string;

    @Column("int")
    stop_order: number;

    @Column({
        type: "simple-enum",
        enum: StopType
    })
    stop_type: StopType;

    @Column({
        type: "timestamp",
        nullable: true
    })
    estimated_arrival: Date;
}
