// Example Verilog module for testing
module top_module (
    input wire clk,
    input wire reset,
    input wire [7:0] data_in,
    output wire [7:0] data_out,
    output wire valid
);

    wire [7:0] intermediate;
    wire enable;

    // Instantiate submodule1
    submodule1 #(
        .WIDTH(8)
    ) u_sub1 (
        .clk(clk),
        .reset(reset),
        .data_in(data_in),
        .data_out(intermediate),
        .enable(enable)
    );

    // Instantiate submodule2
    submodule2 u_sub2 (
        .clk(clk),
        .data_in(intermediate),
        .enable(enable),
        .data_out(data_out),
        .valid(valid)
    );

endmodule

module submodule1 #(
    parameter WIDTH = 8
) (
    input wire clk,
    input wire reset,
    input wire [WIDTH-1:0] data_in,
    output reg [WIDTH-1:0] data_out,
    output reg enable
);

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            data_out <= 0;
            enable <= 0;
        end else begin
            data_out <= data_in;
            enable <= 1;
        end
    end

endmodule

module submodule2 (
    input wire clk,
    input wire [7:0] data_in,
    input wire enable,
    output reg [7:0] data_out,
    output reg valid
);

    always @(posedge clk) begin
        if (enable) begin
            data_out <= data_in + 1;
            valid <= 1;
        end else begin
            data_out <= 0;
            valid <= 0;
        end
    end

endmodule
