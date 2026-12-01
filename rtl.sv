module matrix_keypad_scanner(
    input logic clk,
    input logic rst,
    input logic [3:0] columns,
    output logic [3:0] rows,
    output logic key_valid,
    output logic [3:0] key_code
);
logic [1:0] row_index;
logic [4:0] partial, candidate, stable;
wire [1:0] column_index = columns[0] ? 0 : columns[1] ? 1 : columns[2] ? 2 : 3;
wire [4:0] frame = |columns ? {1'b1,row_index,column_index} : partial;
assign rows = 4'b0001 << row_index;
always_ff @(posedge clk) begin
    if (rst) begin
        row_index <= 0; partial <= 0; candidate <= 0; stable <= 0;
        key_valid <= 0; key_code <= 0;
    end else begin
        key_valid <= 0;
        row_index <= row_index + 1'b1;
        if (row_index == 3) begin
            partial <= 0;
            candidate <= frame;
            if (candidate == frame && stable != frame) begin
                stable <= frame;
                if (frame[4]) begin
                    key_valid <= 1;
                    key_code <= frame[3:0];
                end
            end
        end else partial <= frame;
    end
end
endmodule
