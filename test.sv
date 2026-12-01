`timescale 1ns/1ps
module test;
    logic clk;
    logic rst;
    logic [3:0] columns;
    logic [3:0] rows;
    logic key_valid;
    logic [3:0] key_code;
    matrix_keypad_scanner dut(.*);
    integer csv, cycle=0, checks=0, i;
    task tick;
        begin
            #4; clk=1; #1; cycle=cycle+1;
            $fwrite(csv,"%0d,%0h,%0h,%0h,%0h\n",cycle,columns,rows,key_valid,key_code);
            #4; clk=0; #1;
        end
    endtask
    task check(input logic passed, input string message);
        begin
            checks=checks+1;
            if(passed !== 1'b1) $fatal(1,"Cycle %0d: %s",cycle,message);
        end
    endtask
integer presses = 0;
task scan(input integer key, input integer cycles);
    integer k;
    begin
        for (k=0; k<cycles; k=k+1) begin
            columns = 0;
            if (key>=0 && rows==(1 << (key/4))) columns=1 << (key%4);
            tick;
            if (key_valid) begin
                check(key_code==key, "unexpected key code");
                presses=presses+1;
            end
        end
    end
endtask
    initial begin
        $dumpfile("build/trace.vcd"); $dumpvars(0,test);
        csv=$fopen("build/samples.csv","w");
        if(!csv) $fatal(1,"Cannot open sample file");
        $fdisplay(csv,"cycle,columns,rows,key_valid,key_code");
        clk=0; rst=1; columns=0;
        tick; rst=0;
        for (i=0; i<16; i=i+1) begin
            scan(i,8); check(presses==i+1,"all key positions");
            scan(-1,8);
        end
        scan(5,24); check(presses==17,"long hold emits once");
        scan(-1,8); scan(5,8); check(presses==18,"release and repeat");
        $display("PASS: %0d checks, %0d clock edges",checks,cycle);
        $fclose(csv); $finish;
    end
    initial begin #1000000; $fatal(1,"Testbench timeout"); end
endmodule
