// Example SystemVerilog module with macros
`define DATA_WIDTH 16
`define ADDR_WIDTH 10

module memory_controller (
    input logic clk,
    input logic rst_n,
    input logic [`DATA_WIDTH-1:0] write_data,
    input logic [`ADDR_WIDTH-1:0] address,
    input logic write_enable,
    input logic read_enable,
    output logic [`DATA_WIDTH-1:0] read_data,
    output logic ready
);

    logic [`DATA_WIDTH-1:0] mem_data;
    
    // Instantiate memory block
    memory_block #(
        .DATA_WIDTH(`DATA_WIDTH),
        .ADDR_WIDTH(`ADDR_WIDTH)
    ) u_mem (
        .clk(clk),
        .rst_n(rst_n),
        .addr(address),
        .wdata(write_data),
        .we(write_enable),
        .re(read_enable),
        .rdata(mem_data)
    );

    // Instantiate controller
    mem_fsm u_fsm (
        .clk(clk),
        .rst_n(rst_n),
        .data_in(mem_data),
        .data_out(read_data),
        .ready(ready)
    );

endmodule

module memory_block #(
    parameter DATA_WIDTH = 16,
    parameter ADDR_WIDTH = 10
) (
    input logic clk,
    input logic rst_n,
    input logic [ADDR_WIDTH-1:0] addr,
    input logic [DATA_WIDTH-1:0] wdata,
    input logic we,
    input logic re,
    output logic [DATA_WIDTH-1:0] rdata
);

    logic [DATA_WIDTH-1:0] memory [0:(2**ADDR_WIDTH)-1];

    always_ff @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            rdata <= '0;
        end else begin
            if (we) begin
                memory[addr] <= wdata;
            end
            if (re) begin
                rdata <= memory[addr];
            end
        end
    end

endmodule

module mem_fsm (
    input logic clk,
    input logic rst_n,
    input logic [15:0] data_in,
    output logic [15:0] data_out,
    output logic ready
);

    typedef enum logic [1:0] {
        IDLE = 2'b00,
        BUSY = 2'b01,
        DONE = 2'b10
    } state_t;

    state_t state, next_state;

    always_ff @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            state <= IDLE;
        end else begin
            state <= next_state;
        end
    end

    always_comb begin
        next_state = state;
        ready = 1'b0;
        data_out = data_in;

        case (state)
            IDLE: begin
                next_state = BUSY;
            end
            BUSY: begin
                next_state = DONE;
            end
            DONE: begin
                ready = 1'b1;
                next_state = IDLE;
            end
        endcase
    end

endmodule
